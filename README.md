# PDF Zusammenfügen Container

`PDF Zusammenfügen Container` ist ein deutsches Tool-Repository fuer `pdf zusammenfügen`, `pdf kombinieren` und `pdf mergen` mit `pdfzus`. Es enthaelt eine schlanke CLI sowie eine OCI-Container-Verpackung fuer GHCR, GitLab Container Registry und Quay.io.

## Wofuer dieses Repository gedacht ist

Dieses Projekt richtet sich an Teams und Einzelnutzer, die PDF-Workflows in der eigenen Infrastruktur oder in CI-Jobs ausfuehren wollen.

- PDFs zusammenfuegen
- PDFs komprimieren
- PDFs trennen
- Seiten organisieren
- JPG in PDF umwandeln

## Produktlinks

- Website: [https://pdfzus.de/](https://pdfzus.de/)
- PDF zusammenfuegen: [https://pdfzus.de/#tool](https://pdfzus.de/#tool)
- PDF komprimieren: [https://pdfzus.de/werkzeuge/pdf-komprimieren](https://pdfzus.de/werkzeuge/pdf-komprimieren)
- PDF trennen: [https://pdfzus.de/werkzeuge/pdf-trennen](https://pdfzus.de/werkzeuge/pdf-trennen)
- PDF Seiten organisieren: [https://pdfzus.de/werkzeuge/pdf-seiten](https://pdfzus.de/werkzeuge/pdf-seiten)
- JPG zu PDF: [https://pdfzus.de/werkzeuge/jpg-to-pdf](https://pdfzus.de/werkzeuge/jpg-to-pdf)

## CLI-Nutzung

Installation aus dem Quelltext:

```bash
npm install
npm run build
node dist/cli.js --help
```

Die CLI verwendet weiterhin den Befehl `pdfzus` und spricht mit einer laufenden `pdfzus-core`-API.

Beispiele:

```bash
pdfzus doctor
pdfzus merge angebot.pdf anhang.pdf -o gesamt.pdf
pdfzus compress input.pdf --level balanced -o komprimiert.pdf
pdfzus split input.pdf --ranges 1-3,5 -o split.zip
pdfzus organize input.pdf --order 3,1,2,4 -o organisiert.pdf
pdfzus jpg-to-pdf seite-1.jpg seite-2.jpg -o bilder.pdf
```

## Container-Images

Geplante Pull-Referenzen:

```bash
docker pull ghcr.io/wsgtcyx/pdf-zusammenfuegen:latest
docker pull registry.gitlab.com/<dein-namespace>/pdf-zusammenfuegen/pdf-zusammenfuegen:latest
docker pull quay.io/yxchen1994/pdf-zusammenfuegen:latest
```

Lokaler Container-Test:

```bash
docker build -t pdf-zusammenfuegen:latest .
docker run --rm pdf-zusammenfuegen:latest --help
```

## Release-Strategie

- **GitHub / GHCR**: automatischer Multi-Arch-Build per GitHub Actions
- **GitLab Container Registry**: Build und Push mit `scripts/publish-gitlab.sh`
- **Quay.io**: Build und Push mit `scripts/publish-quay.sh`

Alle Plattformen verwenden dieselbe Produktbeschreibung und verlinken zur `pdfzus`-Startseite.

## GitHub-Actions-Variablen fuer weitere Registries

Wenn Quay.io oder GitLab automatisch mitveroeffentlicht werden sollen, muss das GitHub-Repository die folgenden Eintraege erhalten:

- Repository Variable `QUAY_NAMESPACE=yxchen1994`
- Repository Secret `QUAY_USERNAME=<dein Quay Benutzername oder Robot-Account>`
- Repository Secret `QUAY_PASSWORD=<dein Quay Passwort oder Token>`
- Repository Variable `GITLAB_NAMESPACE=<dein GitLab Namespace>`
- Repository Secret `GITLAB_USERNAME=<dein GitLab Benutzername>`
- Repository Secret `GITLAB_PASSWORD=<dein GitLab Personal Access Token>`

Sobald die Werte gesetzt sind, veroeffentlicht derselbe Workflow automatisch nach GHCR und optional nach Quay.io sowie GitLab Container Registry.

## Datenschutz

Dieses Repository ist fuer Backlinks und Entwickler-Distribution gedacht. Die eigentliche Produktkommunikation bleibt auf [pdfzus.de](https://pdfzus.de/). Dokumente sollen nur in deiner eigenen Infrastruktur oder ueber die Browser-Tools von `pdfzus` verarbeitet werden.
