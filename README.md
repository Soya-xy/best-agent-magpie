# magpie-agent-best-agent

[Magpie](https://github.com/yetone/magpie) Agent plugin for **Best Agent** (`best-agent`).

Adds **Best Agent** to Magpie's Agents page and CLI (`magpie ls`, `magpie best-agent <model>`, `magpie best-agent disconnect`), managing `~/.best-agent/provider.json` cleanly and restoring your previous provider/OAuth setup on disconnect.

## Features

- Manages `~/.best-agent/provider.json` with Magpie's local OpenAI-compatible gateway (`baseURL`, `apiKey`, `kind: "openai"`, `providerId: "magpie"`, `compatibilityMode: "compatible"`).
- Safely clears conflicting OAuth/provider fields (`credentialRef`, `keychainRef`, `transportProfile`, `accountId`, `reasoningEffort`, `maxPromptTokens`) while connected, and relies on Magpie's stash to restore them verbatim on disconnect.
- Syncs selected model's `contextWindowTokens` and `maxOutputTokens` when known.
- Enables Magpie's `effort` control and Library skills directory (`~/.agents/skills`).
- Displays Best Agent's own non-Magpie model in the picker via `own()`.

## Installation

### From local directory

```bash
magpie plugin add /Users/soya/Desktop/git/magpie-agent-best-agent
```

If `magpie` is not on your `PATH` on macOS:

```bash
/Applications/magpie.app/Contents/MacOS/magpie plugin add /Users/soya/Desktop/git/magpie-agent-best-agent
```

### Usage

```bash
# Check detection status
magpie ls

# Pick a Magpie model for Best Agent
magpie best-agent <provider/model>

# Set reasoning effort
magpie best-agent effort high

# Disconnect and restore previous ~/.best-agent/provider.json
magpie best-agent disconnect
```

Restart running `best-agent` sessions after switching models so the updated `provider.json` takes effect.

## Development & Tests

```bash
npm test
# or
node --test best-agent.test.mjs
```
