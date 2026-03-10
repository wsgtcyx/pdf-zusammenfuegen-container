export const DEFAULT_BASE_URL = process.env.PDFZUS_BASE_URL || "http://127.0.0.1:3000";
export const HELP_TEXT = `PDF Zusammenfügen CLI

Verwendung:
  pdfzus [--base-url URL] <befehl> [argumente] [optionen]

Befehle:
  doctor
  merge <datei...> -o <output.pdf>
  compress <datei.pdf> [--level balanced] -o <output.pdf>
  split <datei.pdf> --ranges 1-3,5 -o <output.zip>
  organize <datei.pdf> --order 3,1,2 -o <output.pdf>
  jpg-to-pdf <bild...> -o <output.pdf>

Globale Optionen:
  --base-url <url>   API-Basis-URL. Standard: ${DEFAULT_BASE_URL}
  -h, --help         Hilfe anzeigen
`;
export const COMMAND_EXAMPLES = {
    doctor: "pdfzus doctor",
    merge: "pdfzus merge angebot.pdf anhang.pdf -o gesamt.pdf",
    compress: "pdfzus compress input.pdf --level balanced -o komprimiert.pdf",
    split: "pdfzus split input.pdf --ranges 1-3,5 -o split.zip",
    organize: "pdfzus organize input.pdf --order 3,1,2 -o organisiert.pdf",
    "jpg-to-pdf": "pdfzus jpg-to-pdf seite-1.jpg seite-2.jpg -o bilder.pdf"
};
export const MIME_TYPES = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg"
};
