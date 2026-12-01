#!/usr/bin/env bash
set -euo pipefail

# Generates the typed client from openapi/openapi.yaml into <project>/node_modules.
# Runs on postinstall. npm drops the package when you install something new,
# so run `npm run generate:api-types` again after adding dependencies.

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT_DIR="${1:-$PWD}"
PROJECT_DIR="$(cd "$PROJECT_DIR" && pwd)"
SPEC_FILE="$ROOT_DIR/openapi/openapi.yaml"
SDK_DIR="$PROJECT_DIR/node_modules/@niugh-internal/todo-api-client"
GENERATOR_BIN="$PROJECT_DIR/node_modules/.bin/openapi-generator-cli"
TSC_BIN="$PROJECT_DIR/node_modules/.bin/tsc"

if [ ! -f "$SPEC_FILE" ]; then
  echo "Missing OpenAPI spec at $SPEC_FILE" >&2
  exit 1
fi

if [ ! -x "$GENERATOR_BIN" ]; then
  echo "Missing openapi-generator-cli in $PROJECT_DIR. Run npm install first." >&2
  exit 1
fi

if [ ! -x "$TSC_BIN" ]; then
  echo "Missing TypeScript in $PROJECT_DIR. Run npm install first." >&2
  exit 1
fi

rm -rf "$SDK_DIR"
mkdir -p "$SDK_DIR/src"

cat > "$SDK_DIR/package.json" <<'EOF'
{
  "name": "@niugh-internal/todo-api-client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "sideEffects": false,
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "default": "./dist/index.js"
    }
  }
}
EOF

cat > "$SDK_DIR/tsconfig.json" <<'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "declaration": true,
    "strict": true,
    "exactOptionalPropertyTypes": false,
    "skipLibCheck": true,
    "esModuleInterop": true
  },
  "include": ["src"]
}
EOF

"$GENERATOR_BIN" generate \
  -i "$SPEC_FILE" \
  -g typescript-fetch \
  -o "$SDK_DIR/src" \
  --global-property apiDocs=false,modelDocs=false \
  --additional-properties=typescriptThreePlus=true,supportsES6=true,useSingleRequestParameter=true,modelPropertyNaming=original,enumPropertyNaming=original,importFileExtension=.js

rm -rf "$SDK_DIR/src/docs" "$SDK_DIR/src/.openapi-generator"
rm -f "$SDK_DIR/src/.openapi-generator-ignore"

"$TSC_BIN" -p "$SDK_DIR/tsconfig.json"

echo "Generated local SDK in $SDK_DIR"
