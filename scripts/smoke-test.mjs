import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";

const tempDir = await mkdtemp(path.join(os.tmpdir(), "pdf-zusammenfuegen-"));
const fixturePdfA = path.join(tempDir, "a.pdf");
const fixturePdfB = path.join(tempDir, "b.pdf");
const fixtureJpg = path.join(tempDir, "bild.jpg");
const outputPdf = path.join(tempDir, "out.pdf");
const outputZip = path.join(tempDir, "out.zip");

await writeFile(fixturePdfA, "pdf-a");
await writeFile(fixturePdfB, "pdf-b");
await writeFile(fixtureJpg, "jpg-a");

const requests = [];

const server = http.createServer(async (req, res) => {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const body = Buffer.concat(chunks).toString("utf8");
  requests.push({ method: req.method, url: req.url, body });

  if (req.url === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }

  if (req.url === "/v1/pdf/split") {
    res.writeHead(200, { "content-type": "application/zip" });
    res.end(Buffer.from("split-zip"));
    return;
  }

  res.writeHead(200, { "content-type": "application/pdf" });
  res.end(Buffer.from("pdf-output"));
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();

if (!address || typeof address === "string") {
  throw new Error("Testserver konnte nicht gestartet werden.");
}

const baseUrl = `http://127.0.0.1:${address.port}`;

const run = (args) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["dist/cli.js", "--base-url", baseUrl, ...args], {
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }

      reject(new Error(`CLI exit ${code}\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`));
    });
  });

await run(["doctor"]);
await run(["merge", fixturePdfA, fixturePdfB, "-o", outputPdf]);
await run(["compress", fixturePdfA, "--level", "balanced", "-o", outputPdf]);
await run(["split", fixturePdfA, "--ranges", "1-3,5", "-o", outputZip]);
await run(["organize", fixturePdfA, "--order", "3,1,2", "-o", outputPdf]);
await run(["jpg-to-pdf", fixtureJpg, "-o", outputPdf]);

const mergedBytes = await readFile(outputPdf, "utf8");
const splitBytes = await readFile(outputZip, "utf8");

if (mergedBytes !== "pdf-output") {
  throw new Error("PDF-Ausgabe stimmt nicht.");
}

if (splitBytes !== "split-zip") {
  throw new Error("ZIP-Ausgabe stimmt nicht.");
}

const expectedPaths = [
  "/healthz",
  "/v1/pdf/merge",
  "/v1/pdf/compress",
  "/v1/pdf/split",
  "/v1/pdf/organize",
  "/v1/pdf/jpg-to-pdf"
];

for (const expectedPath of expectedPaths) {
  if (!requests.find((entry) => entry.url === expectedPath)) {
    throw new Error(`Erwarteter Request fehlt: ${expectedPath}`);
  }
}

await new Promise((resolve, reject) => {
  server.close((error) => {
    if (error) {
      reject(error);
      return;
    }

    resolve(undefined);
  });
});

await rm(tempDir, { recursive: true, force: true });

console.log("Smoke-Test erfolgreich.");
