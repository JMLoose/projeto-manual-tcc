import { copyFile, mkdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
const origem = resolve("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs");
const destinoDir=resolve("public/pdfjs");
const destino=resolve(destinoDir,"pdf.worker.min.mjs");
try {
  await stat(origem);
  await mkdir(destinoDir,{recursive:true});
  await copyFile(origem,destino);
  console.log("Worker do PDF.js preparado em public/pdfjs/pdf.worker.min.mjs");
} catch(e) {
  console.error("Não foi possível copiar o worker. Instale pdfjs-dist antes de executar este script.",e);
  process.exitCode=1;
}
