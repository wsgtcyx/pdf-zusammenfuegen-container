FROM node:20-alpine

ARG VERSION=0.1.0
ARG BUILD_DATE=unknown
ARG VCS_REF=unknown
ARG REPOSITORY_URL=https://github.com/wsgtcyx/pdf-zusammenfuegen-container
ARG DOCUMENTATION_URL=https://pdfzus.de/

WORKDIR /app

COPY LICENSE README.md package.json ./
COPY dist ./dist

LABEL org.opencontainers.image.title="PDF Zusammenfügen Container"
LABEL org.opencontainers.image.description="PDF zusammenfügen mit pdfzus: mehrere PDFs kombinieren, mergen, komprimieren, trennen und Seiten organisieren."
LABEL org.opencontainers.image.source="${REPOSITORY_URL}"
LABEL org.opencontainers.image.url="https://pdfzus.de/"
LABEL org.opencontainers.image.documentation="${DOCUMENTATION_URL}"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.version="${VERSION}"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
LABEL org.opencontainers.image.revision="${VCS_REF}"

ENTRYPOINT ["node", "/app/dist/cli.js"]
CMD ["--help"]
