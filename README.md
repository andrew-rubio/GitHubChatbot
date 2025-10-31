# Overview of the Weather Agent template

This agent template is built on top of [Microsoft 365 Agents SDK](https://github.com/Microsoft/Agents).
It showcases a simple Weather Forecast Agent that is hosted on a express core web service. This Agent is configured to accept a request asking for information about a weather forecast and respond to the caller with an Adaptive Card.

This agent template is intended to introduce you the basics of integrating LangChain with the Microsoft 365 Agents SDK in order to build powerful Agents. It can also be used as a the base for a Custom Engine Agent that you choose to develop.

Note: This template requires JSON output from the model which works best from newer versions of the model such as gpt-4o-mini.

## Get started with the template

> **Prerequisites**
>
> To run the template in your local dev machine, you will need:
>
> - [Node.js](https://nodejs.org/), supported versions: 18, 20, 22.
> - [Microsoft 365 Agents Toolkit Visual Studio Code Extension](https://aka.ms/teams-toolkit) latest version or [Microsoft 365 Agents Toolkit CLI](https://aka.ms/teamsfx-toolkit-cli).
> - Prepare your own [Azure OpenAI](https://aka.ms/oai/access) resource.

> For local debugging using Microsoft 365 Agents Toolkit CLI, you need to do some extra steps described in [Set up your Microsoft 365 Agents Toolkit CLI for local debugging](https://aka.ms/teamsfx-cli-debugging).

1. First, select the Microsoft 365 Agents Toolkit icon on the left in the VS Code toolbar.
1. In file *env/.env.playground.user*, fill in your Azure OpenAI key `SECRET_AZURE_OPENAI_API_KEY=<your-key>`, endpoint `AZURE_OPENAI_ENDPOINT=<your-endpoint>`, and deployment name `AZURE_OPENAI_DEPLOYMENT_NAME=<your-deployment>`.
1. Press F5 to start debugging which launches your agent in Microsoft 365 Agents Playground using a web browser. Select `Debug in Microsoft 365 Agents Playground`.
1. You can send any message to get a response from the agent.

**Congratulations**! You are running an agent that can now interact with users in Microsoft 365 Agents Playground.


## What's included in the template

| Folder       | Contents                                            |
| - | - |
| `.vscode`    | VSCode files for debugging                          |
| `appPackage` | Templates for the application manifest        |
| `env`        | Environment files                                   |
| `infra`      | Templates for provisioning Azure resources          |
| `src`        | The source code for the application                 |

The following files can be customized and demonstrate an example implementation to get you started.

| File                                 | Contents                                           |
| - | - |
|`src/index.js`| Sets up the agent server.|
|`src/tools/*.js`| Tools that can be utilized by model.|
|`src/agent.js`| Handles business logics for the Weather Agent.|

The following are Microsoft 365 Agents Toolkit specific project files. You can [visit a complete guide on Github](https://github.com/OfficeDev/TeamsFx/wiki/Teams-Toolkit-Visual-Studio-Code-v5-Guide#overview) to understand how Microsoft 365 Agents Toolkit works.

| File                                 | Contents                                           |
| - | - |
|`m365agents.yml`|This is the main Microsoft 365 Agents Toolkit project file. The project file defines two primary things:  Properties and configuration Stage definitions. |
|`m365agents.local.yml`|This overrides `m365agents.yml` with actions that enable local execution and debugging.|
|`m365agents.playground.yml`| This overrides `m365agents.yml` with actions that enable local execution and debugging in Microsoft 365 Agents Playground.|

## Additional information and references

- [Microsoft 365 Agents Toolkit Documentations](https://docs.microsoft.com/microsoftteams/platform/toolkit/teams-toolkit-fundamentals)
- [Microsoft 365 Agents Toolkit CLI](https://aka.ms/teamsfx-toolkit-cli)
- [Microsoft 365 Agents Toolkit Samples](https://github.com/OfficeDev/TeamsFx-Samples)

## Known issue
- The agent is currently not working in any Teams group chats or Teams channels when the stream response is enabled.

## GitHub integration (new)

This project includes a set of GitHub tools that allow the agent to read information from your GitHub account and repositories. The tools were added to `src/tools/githubTool.js` and expose the following capabilities:

- `GitHubUser` — Get information about the authenticated GitHub user (login, name, public repo count, followers).
- `GitHubRepos` — List repositories for the authenticated user (recently updated, top 10).
- `GitHubRepoContents` — Inspect a repository path (directory listing or file contents). Input JSON: `{ owner?: string, repo: string, path?: string }`. If `owner` is omitted it defaults to the authenticated user.
- `GitHubCodeSearch` — Search code across GitHub using GitHub search syntax. Input JSON: `{ q: string }` (for example: `repo:andrew-rubio/futureinnovators index.html`).

Setup and testing
1. Ensure you have a GitHub Personal Access Token with at least `repo` and `read:user` scopes. Create one at https://github.com/settings/tokens (classic tokens) if needed.
2. Add the token to the environment file `env/.env.playground` as:

```
GITHUB_TOKEN=ghp_XXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

3. Restart the application (the app reads `.env.playground` at startup). In VS Code you can stop the running tasks and start the "Start App in Microsoft 365 Agents Playground" task again. Alternatively run locally:

```powershell
# from the workspace root
npm run dev:teamsfx:playground
```

4. Example queries you can send to the agent (or call directly through tools):

- List your repos: `GitHubRepos` (no input required).
- Get repository directory listing: call `GitHubRepoContents` with: `{ "repo": "futureinnovators", "path": "lessons" }`.
- Get file contents: call `GitHubRepoContents` with: `{ "repo": "futureinnovators", "path": "lessons/01-html-basics.md" }`.
- Search code: call `GitHubCodeSearch` with: `{ "q": "repo:andrew-rubio/futureinnovators index.html" }`.

Notes & troubleshooting
- If the agent responds that the GitHub token is missing or invalid, verify `env/.env.playground` has `GITHUB_TOKEN` set and that the app was restarted after the change.
- The tools will default to your authenticated GitHub user when `owner` is omitted. To inspect other users' public repos, provide `owner` explicitly (and ensure scope/app permissions where applicable).
- Log output (the server console) now includes status messages about environment loading and token presence — check the terminal running the app for details.

If you'd like, I can add a small example chat message handler that demonstrates calling `GitHubRepoContents` from the agent and formatting the response as JSON or an Adaptive Card. Tell me which format you'd prefer.
