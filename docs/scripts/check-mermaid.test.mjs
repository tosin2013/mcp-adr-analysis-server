import assert from 'node:assert/strict';
import test from 'node:test';
import { extract, validate } from './check-mermaid.mjs';

test('extracts real fences, skipping literal Markdown examples', () => {
  const source = [
    '````markdown',
    '```mermaid',
    'not a diagram',
    '```',
    '````',
    '> ~~~Mermaid title="Decision"',
    '> graph LR',
    '> A --> B',
    '> ~~~',
  ].join('\r\n');
  assert.deepEqual(extract('guide.mdx', source), [
    { file: 'guide.mdx', line: 6, text: 'graph LR\r\nA --> B' },
  ]);
});

test('reports all invalid blocks and continues through valid labeled diagrams', async () => {
  const blocks = extract(
    'guide.md',
    [
      '```mermaid',
      'style Start fill:#e1f5ff',
      '```',
      '```mermaid',
      'flowchart LR',
      'Start[Begin] --> Success[Done]',
      '```',
      '```mermaid',
      'flowchart LR',
      'A[unclosed',
      '```',
    ].join('\n')
  );
  const errors = await validate([...blocks, ...extract('bad.mmd', 'not a diagram')]);
  assert.deepEqual(
    errors.map(({ file, line }) => [file, line]),
    [
      ['guide.md', 1],
      ['guide.md', 8],
      ['bad.mmd', 1],
    ]
  );
});

test('fails if discovery returns no diagrams', async () => {
  await assert.rejects(validate([]), /No Mermaid diagrams/);
});
