---
title: MCP ADR Analysis Server
description: Check architecture decisions against source code, investigate drift and document the evidence with your MCP client.
slug: /
hide_table_of_contents: true
displayed_sidebar: null
pagination_next: null
hide_title: true
hide_last_update_time: true
hide_last_update_author: true
---
import DriftExample from '@site/src/components/DriftExample';

<div className="adr-home">
<div className="intro">
<div>
<div className="eyebrow">MCP ADR Analysis Server</div>

# Does your code still follow your decisions?

Connect your AI assistant to a project. Compare architectural decision records (ADRs) with the code and find the files behind each discrepancy.

<div className="start-links">

[Install the server →](./how-to-guides/installation-guide.md)
[Browse tools](./reference/tool-directory.mdx)

</div>
</div>
<DriftExample />
</div>

## Start with a question

<div className="paths">

[01 / Discovery **Where are our ADRs?** Find existing decisions and identify gaps in the record.](./how-to-guides/work-with-existing-adrs.md)

[02 / Analysis **What changed?** Review an existing project and compare decisions with implementation.](./tutorials/02-existing-projects.md)

[03 / Authoring **How do I record a decision?** Walk through your first analysis and write an ADR.](./tutorials/01-first-steps.md)

</div>

## Run your first review

Install with Node.js 24 or later. The default mode uses your MCP client's model without a separate API key.

```bash
npm install -g mcp-adr-analysis-server
mcp-adr-analysis-server --test
```

[Connect your client](./how-to-guides/installation-guide.md#mcp-client-configuration), restart it, then try this prompt.

> Use discover_existing_adrs to find an accepted decision. Use review_existing_adrs to compare it with the code. Cite the files you checked and flag any claims you couldn't verify.

[Explore all guides](./how-to/index.md) · [Read the architecture overview](./explanation/architecture-overview.md)

</div>
