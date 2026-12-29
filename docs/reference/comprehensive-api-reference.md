---
title: MCP client API
description: Discover resources and tools, expand URI templates, and read results with the TypeScript MCP SDK.
---

# MCP client API

Use the [resource directory](./resource-directory.mdx) to read project data and the [tool directory](./tool-directory.mdx) to find actions and their inputs. The installed server determines which operations are available.

## Connect a client

Install the server with the [installation guide](../how-to-guides/installation-guide.md) and add the TypeScript SDK to your client project with `npm install @modelcontextprotocol/sdk@1`. Run this example from the project you want to inspect.

```typescript
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'adr-reader', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: 'mcp-adr-analysis-server',
  env: { PROJECT_PATH: process.cwd(), EXECUTION_MODE: 'prompt-only' },
});

try {
  await client.connect(transport);
  const result = await client.readResource({ uri: 'adr://adr_list' });
  console.log(result.contents);
} finally {
  await client.close();
}
```

Run the following snippets inside the `try` block after connecting and before closing the client.

## Discover resources

| MCP method                 | TypeScript SDK                   | Result                                     |
| -------------------------- | -------------------------------- | ------------------------------------------ |
| `resources/list`           | `client.listResources()`         | Concrete entries with a `uri`              |
| `resources/templates/list` | `client.listResourceTemplates()` | Parameterized entries with a `uriTemplate` |
| `resources/read`           | `client.readResource({ uri })`   | A `contents` array                         |

```typescript
const { resources } = await client.listResources();
console.table(resources.map(({ name, uri }) => ({ name, uri })));

const { resourceTemplates } = await client.listResourceTemplates();
console.table(resourceTemplates.map(({ name, uriTemplate }) => ({ name, uriTemplate })));
```

Version 2.14.20 returns `-32601` for template discovery and includes placeholders in the concrete list. Skip entries with braces on that version. Use a build containing [#1916](https://github.com/tosin2013/mcp-adr-analysis-server/pull/1916) for separate discovery.

## Read a concrete resource

Copy the exact URI from discovery. For example, project status uses an underscore in `adr://project_status`. Read the text of each JSON item before accessing its fields.

```typescript
const { contents } = await client.readResource({ uri: 'adr://project_status' });
for (const item of contents) {
  if (typeof item.text === 'string') {
    console.log(item.mimeType === 'application/json' ? JSON.parse(item.text) : item.text);
  }
}
```

## Expand a template

For `adr://validated_pattern/{platform}`, replace the placeholder with one encoded path segment. The directory generates this request for you. Project-specific resources such as `adr://adr/{id}` need an ID that exists in your project.

```typescript
const platform = 'nodejs';
const pattern = await client.readResource({
  uri: 'adr://validated_pattern/' + encodeURIComponent(platform),
});
console.log(pattern.contents);
```

## Call a tool

Use `tools/list` to inspect the input schema before calling `tools/call`. Tool results use `content` and can report an error through `isError`.

```typescript
const { tools } = await client.listTools();
const discovery = tools.find(tool => tool.name === 'discover_existing_adrs');
if (discovery) {
  console.log(discovery.inputSchema);
  const response = await client.callTool({
    name: discovery.name,
    arguments: { includeContent: false },
  });
  if (response.isError) console.error(response.content);
  else console.log(response.content);
}
```

## Troubleshooting

- **Method not found** — Check the server version and the capabilities returned by `client.getServerCapabilities()`.
- **Unknown resource type** — Compare the URI with the connected server's listing. Check the host spelling and replace every placeholder.
- **Missing ADR or task** — Read `adr://adr_list` or `adr://todo_list` to find IDs in the configured project.
- **Rejected request** — Catch SDK exceptions around the request and inspect the error code and message. Close the client in a `finally` block.
