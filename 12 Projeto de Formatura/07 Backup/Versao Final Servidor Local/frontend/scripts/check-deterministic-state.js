import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { ROOT_DIR, collectFiles, fail, toPosix } from "./hardening-utils.js";

const SRC_DIR = path.resolve(ROOT_DIR, "src");
const DERIVED_STATE_NAME_PATTERN = /(filtered|sorted|derived|computed|mapped|grouped)/i;

function isRelevantSource(relativePath) {
  if (/\.(test|spec)\.(ts|tsx|js|jsx)$/.test(relativePath)) return false;
  if (/\/src\/(tests?|test)\//.test(relativePath)) return false;
  if (/\.d\.ts$/.test(relativePath)) return false;
  return true;
}

function parseSource(absolutePath, sourceText) {
  return ts.createSourceFile(
    absolutePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    absolutePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
}

function getCallName(node) {
  const expression = node.expression;
  if (ts.isIdentifier(expression)) return expression.text;
  if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.name)) {
    return expression.name.text;
  }
  return "";
}

function collectStatePairs(sf) {
  const pairs = [];

  function visit(node) {
    if (!ts.isCallExpression(node)) {
      ts.forEachChild(node, visit);
      return;
    }

    if (getCallName(node) !== "useState") {
      ts.forEachChild(node, visit);
      return;
    }

    const declaration = node.parent;
    if (!ts.isVariableDeclaration(declaration) || !ts.isArrayBindingPattern(declaration.name)) {
      ts.forEachChild(node, visit);
      return;
    }

    const [stateEntry, setterEntry] = declaration.name.elements;
    if (!stateEntry || !setterEntry) {
      ts.forEachChild(node, visit);
      return;
    }

    if (!ts.isBindingElement(stateEntry) || !ts.isBindingElement(setterEntry)) {
      ts.forEachChild(node, visit);
      return;
    }

    if (!stateEntry.name || !setterEntry.name) {
      ts.forEachChild(node, visit);
      return;
    }

    if (!ts.isIdentifier(stateEntry.name) || !ts.isIdentifier(setterEntry.name)) {
      ts.forEachChild(node, visit);
      return;
    }

    pairs.push({
      stateName: stateEntry.name.text,
      setterName: setterEntry.name.text,
      node,
    });

    ts.forEachChild(node, visit);
  }

  visit(sf);
  return pairs;
}

function depsToTokens(sf, depsNode) {
  const tokens = [];
  const invalid = [];

  for (const element of depsNode.elements) {
    if (ts.isIdentifier(element)) {
      tokens.push(element.text);
      continue;
    }

    if (ts.isPropertyAccessExpression(element)) {
      tokens.push(element.getText(sf));
      continue;
    }

    invalid.push(element.getText(sf));
  }

  return { tokens, invalid };
}

function main() {
  const files = collectFiles(SRC_DIR, new Set([".ts", ".tsx"]))
    .filter((file) => isRelevantSource(file.relativePath));

  const invalidUseEffects = [];
  const potentialEffectLoops = [];
  const duplicatedDerivedState = [];

  for (const file of files) {
    const source = fs.readFileSync(file.absolutePath, "utf8");
    const sf = parseSource(file.absolutePath, source);
    const statePairs = collectStatePairs(sf);

    for (const pair of statePairs) {
      if (DERIVED_STATE_NAME_PATTERN.test(pair.stateName)) {
        const loc = sf.getLineAndCharacterOfPosition(pair.node.getStart());
        duplicatedDerivedState.push(
          `${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} estado derivado persistido (${pair.stateName})`
        );
      }
    }

    function visit(node) {
      if (!ts.isCallExpression(node)) {
        ts.forEachChild(node, visit);
        return;
      }

      const callName = getCallName(node);
      if (callName !== "useEffect" && callName !== "useLayoutEffect") {
        ts.forEachChild(node, visit);
        return;
      }

      if (node.arguments.length < 2 || !ts.isArrayLiteralExpression(node.arguments[1])) {
        const loc = sf.getLineAndCharacterOfPosition(node.getStart());
        invalidUseEffects.push(
          `${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} ${callName} sem deps previsivel`
        );
        ts.forEachChild(node, visit);
        return;
      }

      const callback = node.arguments[0];
      if (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback)) {
        const loc = sf.getLineAndCharacterOfPosition(callback.getStart());
        invalidUseEffects.push(
          `${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} ${callName} callback invalido`
        );
        ts.forEachChild(node, visit);
        return;
      }

      const depsNode = node.arguments[1];
      const { tokens: depsTokens, invalid: invalidDeps } = depsToTokens(sf, depsNode);
      if (invalidDeps.length > 0) {
        const loc = sf.getLineAndCharacterOfPosition(depsNode.getStart());
        invalidUseEffects.push(
          `${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} ${callName} deps com expressoes instaveis [${invalidDeps.join(", ")}]`
        );
      }

      const callbackText = callback.getText(sf);
      const hasConditionalGuard = /\bif\s*\(|\bswitch\s*\(|\?\s*[^:]+:/.test(callbackText);
      for (const pair of statePairs) {
        const setterRegex = new RegExp(`\\b${pair.setterName}\\s*\\(`);
        if (!setterRegex.test(callbackText)) {
          continue;
        }

        if (!hasConditionalGuard && depsTokens.includes(pair.stateName)) {
          const loc = sf.getLineAndCharacterOfPosition(node.getStart());
          potentialEffectLoops.push(
            `${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} potencial loop de efeito (${pair.setterName} + dep ${pair.stateName})`
          );
        }

        if (!hasConditionalGuard && depsTokens.length === 0) {
          const loc = sf.getLineAndCharacterOfPosition(node.getStart());
          potentialEffectLoops.push(
            `${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} efeito sem deps com atualizacao de estado (${pair.setterName})`
          );
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(sf);
  }

  if (invalidUseEffects.length > 0 || potentialEffectLoops.length > 0 || duplicatedDerivedState.length > 0) {
    const details = [
      ...invalidUseEffects.map((item) => `- ${item}`),
      ...potentialEffectLoops.map((item) => `- ${item}`),
      ...duplicatedDerivedState.map((item) => `- ${item}`),
    ];

    fail(`Deterministic state validation failed:\n${details.join("\n")}`);
  }

  process.stdout.write("Deterministic state validation passed.\n");
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
