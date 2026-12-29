import { writeFileSync } from 'node:fs';
import { MCP_TOOL_SCHEMAS } from '../src/tools/mcp-tool-schemas.js';

// Keep a snapshot for docs-only builds. The Pages workflow refreshes it before compiling.
const entries = MCP_TOOL_SCHEMAS.map(({ name, description, inputSchema }) => ({
  name,
  description: description?.split('TIP:')[0]?.trim(),
  required: inputSchema.required ?? [],
  optional: Object.keys(inputSchema.properties ?? {}).filter(
    key => !inputSchema.required?.includes(key)
  ),
})).sort((a, b) => a.name.localeCompare(b.name, 'en'));

writeFileSync(
  new URL('../docs/src/tools.json', import.meta.url),
  JSON.stringify(entries, null, 2) + '\n'
);
