import React, { useState } from 'react';
import CodeBlock from '@theme/CodeBlock';
import catalog from '../resources.json';

const examples = {
  id: '001',
  topic: 'authentication',
  task_id: 'task-1',
  rule_id: 'rule-1',
  name: 'typescript',
  platform: 'nodejs',
};

function Entry({ entry }) {
  const uri = entry.uri ?? entry.uriTemplate;
  const parameter = entry.uriTemplate?.match(/\{([^}]+)\}/)?.[1];
  const [value, setValue] = useState(
    uri === 'adr://pattern/{name}' ? 'repository' : (examples[parameter] ?? '')
  );
  const valid = !parameter || (value.trim() && !['.', '..'].includes(value.trim()));
  const expanded = parameter
    ? uri.replace(`{${parameter}}`, encodeURIComponent(value.trim()))
    : uri;
  return (
    <details>
      <summary>
        <code>{uri}</code>
        <span>{entry.name}</span>
      </summary>
      <p>{entry.description}</p>
      {parameter && (
        <label>
          Path parameter <code>{parameter}</code>
          <input type="text" value={value} onChange={event => setValue(event.target.value)} />
        </label>
      )}
      {valid ? (
        <CodeBlock language="typescript" title={`Read · ${entry.mimeType}`}>
          {`const { contents } = await client.readResource({\n  uri: ${JSON.stringify(expanded)},\n});\nconsole.log(contents);`}
        </CodeBlock>
      ) : (
        <p role="status">Enter a path value to generate the example.</p>
      )}
    </details>
  );
}

export default function ResourceDirectory() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const terms = query.toLowerCase().trim().split(/\s+/);
  const groups = [
    ['resources', 'Concrete resources', catalog.resources],
    ['templates', 'URI templates', catalog.resourceTemplates],
  ]
    .filter(([key]) => kind === 'all' || key === kind)
    .map(([key, title, entries]) => {
      const matches = entries.filter(entry => {
        const text = [entry.uri ?? entry.uriTemplate, entry.name, entry.description, entry.mimeType]
          .join(' ')
          .toLowerCase();
        return terms.every(term => text.includes(term));
      });
      return [key, title, matches];
    });
  const count = groups.reduce((sum, [, , entries]) => sum + entries.length, 0);
  return (
    <div className="directory resources">
      <label htmlFor="resource-search">Search by URI, name, description or parameter</label>
      <input
        id="resource-search"
        type="search"
        placeholder="Try project_status or platform"
        value={query}
        onChange={event => setQuery(event.target.value)}
      />
      <div className="resource-controls">
        <select
          aria-label="Resource type"
          value={kind}
          onChange={event => setKind(event.target.value)}
        >
          <option value="all">All types</option>
          <option value="resources">Concrete resources</option>
          <option value="templates">URI templates</option>
        </select>
        <span role="status">
          {count} of {catalog.resources.length + catalog.resourceTemplates.length} entries
        </span>
        {(query || kind !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setKind('all');
            }}
          >
            Reset
          </button>
        )}
      </div>
      {groups.map(
        ([key, title, entries]) =>
          entries.length > 0 && (
            <section key={key}>
              <h2>
                {title} ({entries.length})
              </h2>
              {entries.map(entry => (
                <Entry key={entry.uri ?? entry.uriTemplate} entry={entry} />
              ))}
            </section>
          )
      )}
    </div>
  );
}
