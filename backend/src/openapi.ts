import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import YAML from "yaml";

// openapi.yaml is the source of truth: Swagger UI and both generated SDKs come from it.
const openApiYamlPath = path.resolve(process.cwd(), "../openapi/openapi.yaml");

export function readOpenApiYaml() {
  return fs.readFileSync(openApiYamlPath, "utf8");
}

export function generateOpenApiDocument() {
  return YAML.parse(readOpenApiYaml()) as Record<string, unknown>;
}

export function writeOpenApiDocument(
  outputFile = path.join(process.cwd(), "openapi.json")
) {
  const document = generateOpenApiDocument();
  fs.writeFileSync(outputFile, JSON.stringify(document, null, 2), "utf8");
  return outputFile;
}

const entryPath = process.argv[1];
if (entryPath && import.meta.url === pathToFileURL(entryPath).href) {
  const outputPath = writeOpenApiDocument();
  console.log(`OpenAPI spec written to ${outputPath}`);
}
