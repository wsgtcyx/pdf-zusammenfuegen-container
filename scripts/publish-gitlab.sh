#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${1:-}"
VERSION="${2:-latest}"

if [[ -z "${NAMESPACE}" ]]; then
  echo "Verwendung: scripts/publish-gitlab.sh <namespace> [version]" >&2
  exit 1
fi

IMAGE="registry.gitlab.com/${NAMESPACE}/pdf-zusammenfuegen/pdf-zusammenfuegen"
BUILD_DATE="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
VCS_REF="$(git rev-parse --short HEAD)"

docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --push \
  -t "${IMAGE}:${VERSION}" \
  -t "${IMAGE}:latest" \
  --build-arg VERSION="${VERSION}" \
  --build-arg BUILD_DATE="${BUILD_DATE}" \
  --build-arg VCS_REF="${VCS_REF}" \
  --build-arg REPOSITORY_URL="https://github.com/wsgtcyx/pdf-zusammenfuegen-container" \
  --build-arg DOCUMENTATION_URL="https://pdfzus.de/" \
  .
