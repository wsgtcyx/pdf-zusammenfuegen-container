#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { COMMAND_EXAMPLES, DEFAULT_BASE_URL, HELP_TEXT, MIME_TYPES, type ParsedArguments, type PdfzusCommand } from "./index.js";

const fail = (message: string): never => {
  console.error(`Fehler: ${message}`);
  process.exit(1);
};

const printHelp = (command?: PdfzusCommand) => {
  if (!command) {
    console.log(HELP_TEXT);
    return;
  }

  console.log(`${command}\n\nBeispiel:\n  ${COMMAND_EXAMPLES[command]}`);
};

const parseArguments = (argv: string[]): ParsedArguments | { help: true; command?: PdfzusCommand } => {
  const tokens = [...argv];
  const globals = { baseUrl: DEFAULT_BASE_URL };

  while (tokens[0]?.startsWith("-")) {
    const current = tokens.shift();

    if (current === "-h" || current === "--help") {
      return { help: true };
    }

    if (current === "--base-url") {
      const nextValue = tokens.shift();

      if (nextValue === undefined) {
        fail("Wert fuer --base-url fehlt.");
      }

      const value = nextValue!;
      globals.baseUrl = value;
      continue;
    }

    if (current?.startsWith("--base-url=")) {
      globals.baseUrl = current.slice("--base-url=".length);
      continue;
    }

    fail(`Unbekannte globale Option: ${current}`);
  }

  const command = tokens.shift() as PdfzusCommand | undefined;

  if (!command) {
    return { help: true };
  }

  const args: string[] = [];
  const options: Record<string, string> = {};

  while (tokens.length > 0) {
    const current = tokens.shift()!;

    if (current === "-h" || current === "--help") {
      return { help: true, command };
    }

    if (current === "-o" || current === "--output") {
      const nextValue = tokens.shift();

      if (nextValue === undefined) {
        fail("Wert fuer --output fehlt.");
      }

      const value = nextValue!;
      options.output = value;
      continue;
    }

    if (current.startsWith("--output=")) {
      options.output = current.slice("--output=".length);
      continue;
    }

    if (current.startsWith("--")) {
      const [name, inlineValue] = current.split("=", 2);
      const nextValue = inlineValue ?? tokens.shift();

      if (nextValue === undefined) {
        fail(`Wert fuer ${name} fehlt.`);
      }

      const value = nextValue!;
      options[name.slice(2)] = value;
      continue;
    }

    args.push(current);
  }

  return {
    command,
    args,
    options,
    globals
  };
};

const getMimeType = (filePath: string) => {
  const extension = path.extname(filePath).toLowerCase();
  return MIME_TYPES[extension] || "application/octet-stream";
};

const toUrl = (baseUrl: string, pathname: string) =>
  new URL(pathname, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`).toString();

const appendFile = async (form: FormData, fieldName: string, filePath: string) => {
  const bytes = await readFile(filePath);
  const blob = new Blob([bytes], { type: getMimeType(filePath) });
  form.append(fieldName, blob, path.basename(filePath));
};

const ensureFiles = (files: string[], command: PdfzusCommand) => {
  if (files.length === 0) {
    fail(`Keine Eingabedateien uebergeben.\nBeispiel: ${COMMAND_EXAMPLES[command]}`);
  }
};

const ensureOutput = (output: string | undefined, command: PdfzusCommand) => {
  if (!output) {
    fail(`Ausgabedatei fehlt.\nBeispiel: ${COMMAND_EXAMPLES[command]}`);
  }
};

const saveBinaryResponse = async (response: Response, outputPath: string) => {
  if (!response.ok) {
    const text = await response.text();
    fail(`API-Fehler ${response.status}: ${text || response.statusText}`);
  }

  const buffer = new Uint8Array(await response.arrayBuffer());
  await writeFile(outputPath, buffer);
  console.log(`Gespeichert: ${outputPath}`);
};

const runDoctor = async (baseUrl: string) => {
  const response = await fetch(toUrl(baseUrl, "/healthz"));

  if (!response.ok) {
    fail(`Healthcheck fehlgeschlagen (${response.status}).`);
  }

  console.log(await response.text());
};

const runMerge = async ({ globals, args, options }: ParsedArguments) => {
  ensureFiles(args, "merge");
  ensureOutput(options.output, "merge");

  const form = new FormData();

  for (const file of args) {
    await appendFile(form, "files", file);
  }

  const response = await fetch(toUrl(globals.baseUrl, "/v1/pdf/merge"), {
    method: "POST",
    body: form
  });

  await saveBinaryResponse(response, options.output!);
};

const runCompress = async ({ globals, args, options }: ParsedArguments) => {
  ensureFiles(args, "compress");
  ensureOutput(options.output, "compress");

  const form = new FormData();
  await appendFile(form, "file", args[0]!);
  form.append("level", options.level || "balanced");

  const response = await fetch(toUrl(globals.baseUrl, "/v1/pdf/compress"), {
    method: "POST",
    body: form
  });

  await saveBinaryResponse(response, options.output!);
};

const runSplit = async ({ globals, args, options }: ParsedArguments) => {
  ensureFiles(args, "split");
  ensureOutput(options.output, "split");

  if (!options.ranges) {
    fail(`--ranges fehlt.\nBeispiel: ${COMMAND_EXAMPLES.split}`);
  }

  const form = new FormData();
  await appendFile(form, "file", args[0]!);
  form.append("ranges", options.ranges);

  const response = await fetch(toUrl(globals.baseUrl, "/v1/pdf/split"), {
    method: "POST",
    body: form
  });

  await saveBinaryResponse(response, options.output!);
};

const runOrganize = async ({ globals, args, options }: ParsedArguments) => {
  ensureFiles(args, "organize");
  ensureOutput(options.output, "organize");

  if (!options.order) {
    fail(`--order fehlt.\nBeispiel: ${COMMAND_EXAMPLES.organize}`);
  }

  const form = new FormData();
  await appendFile(form, "file", args[0]!);
  form.append("order", options.order);

  const response = await fetch(toUrl(globals.baseUrl, "/v1/pdf/organize"), {
    method: "POST",
    body: form
  });

  await saveBinaryResponse(response, options.output!);
};

const runJpgToPdf = async ({ globals, args, options }: ParsedArguments) => {
  ensureFiles(args, "jpg-to-pdf");
  ensureOutput(options.output, "jpg-to-pdf");

  const form = new FormData();

  for (const file of args) {
    await appendFile(form, "images", file);
  }

  const response = await fetch(toUrl(globals.baseUrl, "/v1/pdf/jpg-to-pdf"), {
    method: "POST",
    body: form
  });

  await saveBinaryResponse(response, options.output!);
};

const main = async () => {
  const parsed = parseArguments(process.argv.slice(2));

  if ("help" in parsed) {
    printHelp(parsed.command);
    return;
  }

  switch (parsed.command) {
    case "doctor":
      await runDoctor(parsed.globals.baseUrl);
      return;
    case "merge":
      await runMerge(parsed);
      return;
    case "compress":
      await runCompress(parsed);
      return;
    case "split":
      await runSplit(parsed);
      return;
    case "organize":
      await runOrganize(parsed);
      return;
    case "jpg-to-pdf":
      await runJpgToPdf(parsed);
      return;
    default:
      fail(`Unbekannter Befehl: ${(parsed as { command?: string }).command}`);
  }
};

main().catch((error: unknown) => {
  fail(error instanceof Error ? error.message : String(error));
});
