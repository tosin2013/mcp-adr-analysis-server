import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

// Mermaid initializes DOMPurify at import time, even for syntax-only checks.
// The empty DOM has no script execution or external resource loading enabled.
globalThis.window = new JSDOM('').window;
globalThis.document = globalThis.window.document;
const { default: mermaid } = await import('mermaid');
mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });

export function extract(file, source) {
  if (/\.mmd$/i.test(file)) return [{ file, line: 1, text: source }];
  if (!/mermaid/i.test(source)) return [];
  const diagrams = [];
  visit(fromMarkdown(source), 'code', node => {
    if (node.lang?.toLowerCase() === 'mermaid') {
      diagrams.push({ file, line: node.position.start.line, text: node.value });
    }
  });
  return diagrams;
}

export async function validate(diagrams) {
  if (!diagrams.length) throw new Error('No Mermaid diagrams found. Check file discovery.');
  const errors = [];
  for (const { file, line, text } of diagrams) {
    try {
      await mermaid.parse(text);
    } catch (error) {
      errors.push({ file, line, message: String(error.message ?? error) });
    }
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const files = execFileSync(
    'git',
    ['ls-files', '-z', '--', ':(icase)*.md', ':(icase)*.mdx', ':(icase)*.mmd'],
    { cwd: root, encoding: 'utf8' }
  )
    .split('\0')
    .filter(Boolean);
  const diagrams = files.flatMap(file => extract(file, readFileSync(join(root, file), 'utf8')));
  const errors = await validate(diagrams);
  for (const { file, line, message } of errors) {
    console.error(`Mermaid error in ${file}:${line}: ${message}`.replace(/[\r\n]+/g, ' '));
  }
  console.log(`Checked ${diagrams.length} Mermaid diagrams, ${errors.length} invalid.`);
  if (errors.length) process.exitCode = 1;
}
