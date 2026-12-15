import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const RAIZES = ["src", "automacoes", "scripts"];
const EXTENSOES_IMPORT = [".js", ".mjs", ".cjs", ".json"];
const IMPORT_REGEX =
  /(?:import\s+(?:[^"'`]+?\s+from\s+)?|export\s+(?:\*\s+from\s+|{[^}]*}\s+from\s+)|import\s*\()\s*["'`]([^"'`]+)["'`]/g;

const CAMADAS_FEATURE = new Set([
  "controllers",
  "services",
  "repositories",
  "validators",
  "models",
  "routes",
  "publishers",
]);

const CAMADAS_CONTAINER = new Set(["controllers", "services", "repositories", "publishers"]);
const CAMADAS_ROTAS_APP = new Set(["routes"]);

const DIRETORIO_FEATURES = path.resolve("src/features");
const DIRETORIO_CONTAINER = path.resolve("src/app/container");
const DIRETORIO_ROTAS = path.resolve("src/app/routes");

function normalizarSeparadores(valor) {
  return String(valor || "").replace(/\\/g, "/");
}

function coletarArquivosJs(caminhoRelativo) {
  const caminho = path.resolve(caminhoRelativo);
  if (!fs.existsSync(caminho)) return [];

  const stat = fs.statSync(caminho);
  if (stat.isFile()) {
    return caminho.endsWith(".js") ? [caminho] : [];
  }

  const itens = fs.readdirSync(caminho, { withFileTypes: true });
  const arquivos = [];

  for (const item of itens) {
    if (item.name === "node_modules" || item.name === "dist") continue;
    const completo = path.join(caminho, item.name);
    if (item.isDirectory()) {
      arquivos.push(...coletarArquivosJs(completo));
      continue;
    }
    if (item.isFile() && completo.endsWith(".js")) {
      arquivos.push(completo);
    }
  }

  return arquivos;
}

function checarArquivo(file) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
    return null;
  } catch (erro) {
    const saida = [
      String(erro?.stdout || ""),
      String(erro?.stderr || ""),
      erro?.message ? String(erro.message) : "",
    ]
      .filter(Boolean)
      .join("\n")
      .trim();
    return saida || "Erro de sintaxe.";
  }
}

function resolveImport(file, specifier) {
  const absoluto = path.resolve(path.dirname(file), specifier);
  const candidatos = [absoluto];

  for (const ext of EXTENSOES_IMPORT) {
    candidatos.push(`${absoluto}${ext}`);
    candidatos.push(path.join(absoluto, `index${ext}`));
  }

  for (const candidato of candidatos) {
    if (fs.existsSync(candidato) && fs.statSync(candidato).isFile()) {
      return candidato;
    }
  }

  return null;
}

function extrairImports(file) {
  const conteudo = fs.readFileSync(file, "utf8");
  const imports = [];
  IMPORT_REGEX.lastIndex = 0;
  let match = IMPORT_REGEX.exec(conteudo);

  while (match) {
    const specifier = String(match[1] || "").trim();
    if (specifier) {
      imports.push(specifier);
    }
    match = IMPORT_REGEX.exec(conteudo);
  }

  return imports;
}

function checarImportsRelativos(file) {
  const imports = extrairImports(file);
  const falhas = [];

  for (const specifier of imports) {
    if (!(specifier.startsWith(".") || specifier.startsWith("/"))) continue;

    const resolved = resolveImport(file, specifier);
    if (!resolved) {
      falhas.push(specifier);
    }
  }

  return falhas;
}

function obterContextoFeature(file) {
  const relativo = normalizarSeparadores(path.relative(DIRETORIO_FEATURES, file));
  if (!relativo || relativo.startsWith("../") || relativo === "..") return null;

  const partes = relativo.split("/");
  if (partes.length < 2) return null;

  const feature = partes[0];
  const camada = partes.length >= 3 ? partes[1] : null;
  const dentroDaFeature = partes.length >= 3;

  return {
    feature,
    camada,
    dentroDaFeature,
    relativo,
  };
}

function parseImportFeature(specifier) {
  const normalizado = normalizarSeparadores(specifier);
  const match = normalizado.match(/^#features\/([^/]+)(?:\/([^/]+))?/);
  if (!match) return null;

  return {
    feature: match[1] || "",
    camada: match[2] || null,
    specifier: normalizado,
  };
}

function checarArquitetura(file) {
  const falhas = [];
  const contextoFeature = obterContextoFeature(file);
  const imports = extrairImports(file);
  const arquivoNormalizado = normalizarSeparadores(path.resolve(file));

  if (contextoFeature) {
    if (!contextoFeature.dentroDaFeature) {
      falhas.push(
        "arquivo da feature fora de camada: use controllers/services/repositories/validators/models/routes/publishers"
      );
    } else if (!CAMADAS_FEATURE.has(contextoFeature.camada)) {
      falhas.push(`camada invalida na feature: ${contextoFeature.camada}`);
    }
  }

  for (const specifier of imports) {
    const importFeature = parseImportFeature(specifier);
    if (!importFeature) continue;

    if (!importFeature.camada || !CAMADAS_FEATURE.has(importFeature.camada)) {
      falhas.push(`import #features fora do padrao de camada: ${importFeature.specifier}`);
      continue;
    }

    if (
      contextoFeature &&
      contextoFeature.dentroDaFeature &&
      importFeature.feature !== contextoFeature.feature
    ) {
      falhas.push(`import cruzado entre features nao permitido: ${importFeature.specifier}`);
    }

    if (arquivoNormalizado.startsWith(normalizarSeparadores(DIRETORIO_CONTAINER))) {
      if (!CAMADAS_CONTAINER.has(importFeature.camada)) {
        falhas.push(
          `container deve importar apenas controllers/services/repositories/publishers: ${importFeature.specifier}`
        );
      }
    }

    if (arquivoNormalizado.startsWith(normalizarSeparadores(DIRETORIO_ROTAS))) {
      if (!CAMADAS_ROTAS_APP.has(importFeature.camada)) {
        falhas.push(`app/routes deve importar apenas camada routes: ${importFeature.specifier}`);
      }
    }
  }

  return falhas;
}

function run() {
  const arquivos = RAIZES.flatMap((raiz) => coletarArquivosJs(raiz)).sort();
  const falhasSintaxe = [];
  const falhasImport = [];
  const falhasArquitetura = [];

  for (const arquivo of arquivos) {
    const erroSintaxe = checarArquivo(arquivo);
    if (erroSintaxe) {
      falhasSintaxe.push({ arquivo, erro: erroSintaxe });
      continue;
    }

    const importsInvalidos = checarImportsRelativos(arquivo);
    if (importsInvalidos.length > 0) {
      falhasImport.push({ arquivo, imports: importsInvalidos });
    }

    const falhasArquivoArquitetura = checarArquitetura(arquivo);
    if (falhasArquivoArquitetura.length > 0) {
      falhasArquitetura.push({ arquivo, falhas: falhasArquivoArquitetura });
    }
  }

  if (falhasSintaxe.length > 0 || falhasImport.length > 0 || falhasArquitetura.length > 0) {
    if (falhasSintaxe.length > 0) {
      console.error(`Falha no check de sintaxe (${falhasSintaxe.length} arquivo(s)).`);
    }

    for (const falha of falhasSintaxe) {
      console.error(`\n[${falha.arquivo}]\n${falha.erro}`);
    }

    if (falhasImport.length > 0) {
      console.error(`\nFalha no check de imports relativos (${falhasImport.length} arquivo(s)).`);
    }

    for (const falha of falhasImport) {
      console.error(`\n[${falha.arquivo}]`);
      for (const specifier of falha.imports) {
        console.error(`- import nao resolvido: ${specifier}`);
      }
    }

    if (falhasArquitetura.length > 0) {
      console.error(`\nFalha no check de arquitetura (${falhasArquitetura.length} arquivo(s)).`);
    }

    for (const falha of falhasArquitetura) {
      console.error(`\n[${falha.arquivo}]`);
      for (const item of falha.falhas) {
        console.error(`- ${item}`);
      }
    }

    process.exitCode = 1;
    return;
  }

  console.log(`Check de sintaxe, imports e arquitetura OK (${arquivos.length} arquivo(s)).`);
}

run();
