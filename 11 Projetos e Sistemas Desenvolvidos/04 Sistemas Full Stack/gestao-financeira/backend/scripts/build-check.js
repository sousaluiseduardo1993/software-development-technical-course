const modulesToImport = [
  "../src/app.js",
  "../src/routes/index.js",
  "../src/services/authService.js",
  "../src/services/categoryService.js",
  "../src/services/transactionService.js",
  "../src/services/summaryService.js"
];

async function run() {
  for (const modulePath of modulesToImport) {
    await import(modulePath);
  }

  // eslint-disable-next-line no-console
  console.log("Build check concluido com sucesso.");
}

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Build check falhou:", error.message);
  process.exit(1);
});
