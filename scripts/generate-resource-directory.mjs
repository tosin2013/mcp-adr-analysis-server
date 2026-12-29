import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const target = new URL('../docs/src/resources.json', import.meta.url);
const client = new Client({ name: 'resource-directory', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL('../dist/src/index.js', import.meta.url))],
  env: { EXECUTION_MODE: 'prompt-only', LOG_LEVEL: 'error' },
});

try {
  await client.connect(transport);
  const { resources, nextCursor: moreResources } = await client.listResources();
  const { resourceTemplates, nextCursor: moreTemplates } = await client.listResourceTemplates();
  if (moreResources || moreTemplates) {
    throw new Error('Discovery is now paginated. Update the generator to fetch every page.');
  }
  for (const { uriTemplate } of resourceTemplates) {
    if (!/^[^{}]+\{\w+\}$/.test(uriTemplate)) {
      throw new Error(`Update the directory form to support this template: ${uriTemplate}`);
    }
  }
  const snapshot = JSON.stringify({ resources, resourceTemplates }, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== snapshot) {
      throw new Error(
        'Resource directory is stale. Run npm run docs:resources and commit docs/src/resources.json.'
      );
    }
  } else {
    writeFileSync(target, snapshot);
  }
} finally {
  await client.close();
}
