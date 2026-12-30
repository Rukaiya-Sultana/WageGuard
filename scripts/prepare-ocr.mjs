import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const workerPath = require.resolve("tesseract.js/dist/worker.min.js");
const requireFromTesseract = createRequire(workerPath);
const output = new URL("../public/ocr-runtime/", import.meta.url);
await mkdir(output, { recursive: true });

const coreFiles = ["", "-simd", "-relaxedsimd"].map(mode => `tesseract-core${mode}-lstm.wasm.js`);
const assets = [
  [workerPath, "worker.min.js"],
  [require.resolve("tesseract.js/LICENSE.md"), "tesseract-license.md"],
  [require.resolve("tesseract.js/dist/worker.min.js.LICENSE.txt"), "worker.min.js.LICENSE.txt"],
  [requireFromTesseract.resolve("tesseract.js-core/LICENSE"), "tesseract-core-license.txt"],
  ...coreFiles.map(file => [requireFromTesseract.resolve(`tesseract.js-core/${file}`), file]),
  [require.resolve("@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz"), "eng.traineddata.gz"],
];
await Promise.all(assets.map(([source, name]) => copyFile(source, new URL(name, output))));
