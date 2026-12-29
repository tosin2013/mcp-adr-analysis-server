import React, { useState } from 'react';
import tools from '../tools.json';

export default function ToolDirectory() {
  const [query, setQuery] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = tools.filter(tool => {
    const text = [tool.name, tool.description, ...tool.required, ...tool.optional]
      .join(' ')
      .toLowerCase();
    return terms.every(word => text.includes(word));
  });
  return (
    <div className="directory">
      <label htmlFor="filter-tools">Filter by tool name, description or parameter</label>
      <input
        id="filter-tools"
        type="search"
        value={query}
        placeholder="Try adrPath or search_codebase"
        onChange={event => setQuery(event.target.value)}
      />
      <p role="status">
        {matches.length} of {tools.length} tools
      </p>
      {matches.length === 0 && (
        <button type="button" onClick={() => setQuery('')}>
          Clear filter
        </button>
      )}
      {matches.map(tool => (
        <details key={tool.name}>
          <summary>
            <code>{tool.name}</code>
          </summary>
          <p>{tool.description}</p>
          <dl>
            <dt>Required parameters</dt>
            <dd>{tool.required.join(', ') || 'None'}</dd>
            <dt>Optional parameters</dt>
            <dd>{tool.optional.join(', ') || 'None'}</dd>
          </dl>
        </details>
      ))}
    </div>
  );
}
