# Install and connect the server

Use this guide for a local MCP client that starts a process over standard input and output (stdio). In the default mode your client supplies the model. You can leave provider credentials unset.

## System requirements

Install [Node.js 24 or later](https://nodejs.org/) and npm 9 or later. Open a terminal in the project you want to review and check both commands.

```bash
node --version
npm --version
```

## Quick installation

```bash
npm install -g mcp-adr-analysis-server
mcp-adr-analysis-server --version
mcp-adr-analysis-server --test
```

The last command should report that the server can start and then exit. This checks the local installation. Verify the client connection separately below.

## MCP client configuration

Open your client's MCP settings. For a client that accepts `mcpServers` JSON, merge the following entry with your existing servers. Replace the path with the absolute path to the repository root. On Windows, use escaped backslashes such as `C:\\work\\orders`.

```json
{
  "mcpServers": {
    "adr-analysis": {
      "command": "mcp-adr-analysis-server",
      "env": {
        "PROJECT_PATH": "/absolute/path/to/project",
        "ADR_DIRECTORY": "docs/adrs"
      }
    }
  }
}
```

Save the configuration and restart the client. If your client uses a form, choose stdio, enter the command above and add the two environment variables. See [client-specific instructions](../reference/mcp-client-config.md) for configuration locations and examples.

## Verification

1. Open your client's tool list and look for `discover_existing_adrs`.
2. Ask the assistant to list ADRs in the configured project without changing any files.
3. Compare one returned path with the repository. If you have no ADRs yet, follow the [first analysis tutorial](../tutorials/01-first-steps.md).

## Environment setup

| Setting | When to change it |
| --- | --- |
| `PROJECT_PATH` | Point the server at the repository your assistant should inspect. Without it the server uses its working directory. |
| `ADR_DIRECTORY` | Set the path relative to your project if decisions live outside `docs/adrs`. |
| `LOG_LEVEL` | Temporarily use `DEBUG` when investigating a connection problem. Review logs for sensitive content before sharing. |

Legacy server-side model execution is optional. See the [client configuration reference](../reference/mcp-client-config.md) before enabling it. Keep secrets out of committed configuration files.

## Installation methods

For a project-local installation, run the following from the repository root.

```bash
npm install --save-dev mcp-adr-analysis-server
npx --no-install mcp-adr-analysis-server --test
```

For a source checkout of the server, run these commands inside that checkout.

```bash
npm ci
npm run build
node dist/src/index.js --test
```

Use the absolute path to the built `dist/src/index.js` as the first argument to `node` in your client.

## Troubleshooting

- **Command not found** — Run `command -v mcp-adr-analysis-server` on macOS or Linux, or `Get-Command mcp-adr-analysis-server` in PowerShell. Use the full executable path if a desktop client has a different PATH.
- **No decisions found** — Check that the project root exists and the ADR directory is relative to it. Confirm that the client can read those files.
- **Native module build failed** — Check the active Node.js version and install the [node-gyp prerequisites](https://github.com/nodejs/node-gyp#installation) for your platform.
- **Tools missing after restart** — Check the server log in your client. See [connection troubleshooting](./troubleshooting.md) for more checks.

## Uninstallation

Remove the client entry and restart the client. For a global install run `npm uninstall -g mcp-adr-analysis-server`. For a local install run `npm uninstall mcp-adr-analysis-server` in the project. Your decision records remain in the repository.
