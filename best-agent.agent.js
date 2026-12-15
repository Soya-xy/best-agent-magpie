// Best Agent (https://github.com/Simon-He95/best-agent-releases) stores its
// active provider and model in ~/.best-agent/provider.json.
//
// Its Rust Config struct uses #[serde(rename_all = "camelCase", deny_unknown_fields)]
// and rejects conflicting OAuth fields (credentialRef, transportProfile, accountId)
// when connecting with an API key. Clearing those fields to null lets Rust serde
// deserialize them as None while magpie stashes the user's previous values and
// restores them intact on disconnect.
//
// Skills are discovered from ~/.agents/skills (alongside ~/.codex/skills).
// MCP settings (~/.best-agent/mcp.json) use a strict custom transport schema, so
// library.mcp is intentionally omitted.

const ICON =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iQmVzdCBBZ2VudCI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImJhLXB1dHR5IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNlZGU3ZGEiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjYmNiM2EwIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJiYS1mYXNjaWEiIHgxPSIwIiB5MT0iMCIgeDI9IjAiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzIzMjkyNCIvPgogICAgICA8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMxNzFiMTgiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8cmFkaWFsR3JhZGllbnQgaWQ9ImJhLXR1YmUiIGN4PSI1MCUiIGN5PSI0NiUiIHI9IjYyJSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMwYjNhMWUiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI3MCUiIHN0b3AtY29sb3I9IiMwNDE4MGMiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMDIwYjA1Ii8+CiAgICA8L3JhZGlhbEdyYWRpZW50PgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJiYS1wbGF0ZSIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjZThlMmQ1Ii8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YzBhZSIvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICAgIDxmaWx0ZXIgaWQ9ImJhLWdsb3ciIHg9Ii0zMCUiIHk9Ii0zMCUiIHdpZHRoPSIxNjAlIiBoZWlnaHQ9IjE2MCUiPgogICAgICA8ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSI0LjQiIHJlc3VsdD0iYiIvPgogICAgICA8ZmVNZXJnZT48ZmVNZXJnZU5vZGUgaW49ImIiLz48ZmVNZXJnZU5vZGUgaW49IlNvdXJjZUdyYXBoaWMiLz48L2ZlTWVyZ2U+CiAgICA8L2ZpbHRlcj4KICAgIDxjbGlwUGF0aCBpZD0iYmEtc2NyZWVuIj4KICAgICAgPHBhdGggZD0iTTY0LDM2IEMxMDYsMzEuNSAxNTAsMzEuNSAxOTIsMzYgQzIxMCwzOCAyMTcsNDUgMjE5LDYzIEMyMjIsOTQgMjIyLDEzMCAyMTksMTYxIEMyMTcsMTc5IDIxMCwxODYgMTkyLDE4OCBDMTUwLDE5Mi41IDEwNiwxOTIuNSA2NCwxODggQzQ2LDE4NiAzOSwxNzkgMzcsMTYxIEMzNCwxMzAgMzQsOTQgMzcsNjMgQzM5LDQ1IDQ2LDM4IDY0LDM2IFoiLz4KICAgIDwvY2xpcFBhdGg+CiAgPC9kZWZzPgogIDwhLS0gV2FybSBNYWNpbnRvc2ggUHV0dHkgT3V0ZXIgU2hlbGwgLS0+CiAgPHJlY3Qgd2lkdGg9IjI1NiIgaGVpZ2h0PSIyNTYiIHJ4PSI1NyIgZmlsbD0idXJsKCNiYS1wdXR0eSkiLz4KICA8IS0tIERlZXAgTW9zcy1DaGFyY29hbCBJbnN0cnVtZW50IElubmVyIEZhc2NpYSAtLT4KICA8cmVjdCB4PSIyMCIgeT0iMjAiIHdpZHRoPSIyMTYiIGhlaWdodD0iMjE2IiByeD0iNDMiIGZpbGw9InVybCgjYmEtZmFzY2lhKSIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utb3BhY2l0eT0iMC40NSIgc3Ryb2tlLXdpZHRoPSIxLjUiLz4KICA8IS0tIEJhcnJlbC1DdXJ2ZWQgUDEgRW1lcmFsZCBQaG9zcGhvciBDUlQgLS0+CiAgPGcgY2xpcC1wYXRoPSJ1cmwoI2JhLXNjcmVlbikiPgogICAgPHJlY3QgeD0iMzAiIHk9IjI4IiB3aWR0aD0iMTk2IiBoZWlnaHQ9IjE3MCIgZmlsbD0idXJsKCNiYS10dWJlKSIvPgogICAgPGcgc3Ryb2tlPSIjNGFkZTgwIiBzdHJva2Utb3BhY2l0eT0iMC4xMCIgc3Ryb2tlLXdpZHRoPSIxLjUiPgogICAgICA8bGluZSB4MT0iMzQiIHkxPSI0MiIgeDI9IjIyMiIgeTI9IjQyIi8+CiAgICAgIDxsaW5lIHgxPSIzNCIgeTE9IjUxIiB4Mj0iMjIyIiB5Mj0iNTEiLz4KICAgICAgPGxpbmUgeDE9IjM0IiB5MT0iNjAiIHgyPSIyMjIiIHkyPSI2MCIvPgogICAgICA8bGluZSB4MT0iMzQiIHkxPSI2OSIgeDI9IjIyMiIgeTI9IjY5Ii8+CiAgICAgIDxsaW5lIHgxPSIzNCIgeTE9Ijc4IiB4Mj0iMjIyIiB5Mj0iNzgiLz4KICAgICAgPGxpbmUgeDE9IjM0IiB5MT0iODciIHgyPSIyMjIiIHkyPSI4NyIvPgogICAgICA8bGluZSB4MT0iMzQiIHkxPSI5NiIgeDI9IjIyMiIgeTI9Ijk2Ii8+CiAgICAgIDxsaW5lIHgxPSIzNCIgeTE9IjEwNSIgeDI9IjIyMiIgeTI9IjEwNSIvPgogICAgICA8bGluZSB4MT0iMzQiIHkxPSIxMTQiIHgyPSIyMjIiIHkyPSIxMTQiLz4KICAgICAgPGxpbmUgeDE9IjM0IiB5MT0iMTIzIiB4Mj0iMjIyIiB5Mj0iMTIzIi8+CiAgICAgIDxsaW5lIHgxPSIzNCIgeTE9IjEzMiIgeDI9IjIyMiIgeTI9IjEzMiIvPgogICAgICA8bGluZSB4MT0iMzQiIHkxPSIxNDEiIHgyPSIyMjIiIHkyPSIxNDEiLz4KICAgICAgPGxpbmUgeDE9IjM0IiB5MT0iMTUwIiB4Mj0iMjIyIiB5Mj0iMTUwIi8+CiAgICAgIDxsaW5lIHgxPSIzNCIgeTE9IjE1OSIgeDI9IjIyMiIgeTI9IjE1OSIvPgogICAgICA8bGluZSB4MT0iMzQiIHkxPSIxNjgiIHgyPSIyMjIiIHkyPSIxNjgiLz4KICAgICAgPGxpbmUgeDE9IjM0IiB5MT0iMTc3IiB4Mj0iMjIyIiB5Mj0iMTc3Ii8+CiAgICAgIDxsaW5lIHgxPSIzNCIgeTE9IjE4NiIgeDI9IjIyMiIgeTI9IjE4NiIvPgogICAgPC9nPgogICAgPGcgZmlsdGVyPSJ1cmwoI2JhLWdsb3cpIj4KICAgICAgPHRleHQgeD0iNTIiIHk9IjEzMCIgZm9udC1mYW1pbHk9IidTRiBNb25vJywgdWktbW9ub3NwYWNlLCBTRk1vbm8tUmVndWxhciwgTWVubG8sIE1vbmFjbywgQ29uc29sYXMsIG1vbm9zcGFjZSIgZm9udC1zaXplPSI1MiIgZm9udC13ZWlnaHQ9IjgwMCIgZmlsbD0iIzRhZGU4MCI+YmE8L3RleHQ+CiAgICAgIDxwYXRoIGQ9Ik0xMzIgOTUgTDE1NSAxMTMgTDEzMiAxMzEiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzRhZGU4MCIgc3Ryb2tlLXdpZHRoPSI5IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KICAgICAgPHJlY3QgeD0iMTY1IiB5PSIxMjMiIHdpZHRoPSIyNyIgaGVpZ2h0PSI5IiByeD0iMy41IiBmaWxsPSIjYmJmN2QwIi8+CiAgICA8L2c+CiAgICA8cGF0aCBkPSJNNDYgNDQgQzk0IDM1LCAxNjIgMzUsIDIxMCA0NCBMMjA0IDcwIEMxNTggNjEsIDk4IDYxLCA1MiA3MCBaIiBmaWxsPSIjZmZmZmZmIiBvcGFjaXR5PSIwLjExIi8+CiAgPC9nPgogIDxwYXRoIGQ9Ik02NCwzNiBDMTA2LDMxLjUgMTUwLDMxLjUgMTkyLDM2IEMyMTAsMzggMjE3LDQ1IDIxOSw2MyBDMjIyLDk0IDIyMiwxMzAgMjE5LDE2MSBDMjE3LDE3OSAyMTAsMTg2IDE5MiwxODggQzE1MCwxOTIuNSAxMDYsMTkyLjUgNjQsMTg4IEM0NiwxODYgMzksMTc5IDM3LDE2MSBDMzQsMTMwIDM0LDk0IDM3LDYzIEMzOSw0NSA0NiwzOCA2NCwzNiBaIiBmaWxsPSJub25lIiBzdHJva2U9IiMwNzBhMDgiIHN0cm9rZS13aWR0aD0iMi40Ii8+CiAgPCEtLSBCb3R0b20gQ2hpbiBCYXI6IEJydXNoZWQgUHV0dHktU2lsdmVyIE5hbWVwbGF0ZSArIEVtZXJhbGQgUG93ZXIgTEVEIC0tPgogIDxyZWN0IHg9IjQyIiB5PSIyMDUiIHdpZHRoPSI3OCIgaGVpZ2h0PSIxNSIgcng9IjMuOCIgZmlsbD0idXJsKCNiYS1wbGF0ZSkiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLW9wYWNpdHk9IjAuMzUiIHN0cm9rZS13aWR0aD0iMSIvPgogIDx0ZXh0IHg9IjgxIiB5PSIyMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSInU0YgTW9ubycsIHVpLW1vbm9zcGFjZSwgU0ZNb25vLVJlZ3VsYXIsIE1lbmxvLCBNb25hY28sIENvbnNvbGFzLCBtb25vc3BhY2UiIGZvbnQtc2l6ZT0iOS41IiBmb250LXdlaWdodD0iODAwIiBsZXR0ZXItc3BhY2luZz0iMC44IiBmaWxsPSIjMTgyMDFhIj5CRVNUwrdDTEk8L3RleHQ+CiAgPHJlY3QgeD0iMTc4IiB5PSIyMDcuNSIgd2lkdGg9IjM0IiBoZWlnaHQ9IjEwIiByeD0iNSIgZmlsbD0iIzBkMTIwZSIvPgogIDxyZWN0IHg9IjE4MCIgeT0iMjA5IiB3aWR0aD0iMzAiIGhlaWdodD0iNyIgcng9IjMuNSIgZmlsbD0iIzIyYzU1ZSIgZmlsdGVyPSJ1cmwoI2JhLWdsb3cpIi8+CiAgPHJlY3QgeD0iMS41IiB5PSIxLjUiIHdpZHRoPSIyNTMiIGhlaWdodD0iMjUzIiByeD0iNTUuNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmZmZmIiBzdHJva2Utb3BhY2l0eT0iMC43OCIgc3Ryb2tlLXdpZHRoPSIyLjIiLz4KPC9zdmc+"

export const agent = {
  id: "best-agent",
  name: "Best Agent",
  icon: ICON,
  bin: "best-agent",
  dir: "~/.best-agent",
  config: "~/.best-agent/provider.json",
  model: "model",
  prefix: "",
  effort: true,
  ua: ["best-agent"],
  notice: "Restart running best-agent sessions to pick up the new model.",
  library: {
    skills: "~/.agents/skills",
  },
}

const MAX_U32 = 0xffffffff

const SERVICE_HOSTS = [
  ["api.openai.com", "OpenAI"],
  ["api.anthropic.com", "Anthropic"],
  ["generativelanguage.googleapis.com", "Google"],
  ["openrouter.ai", "OpenRouter"],
  ["api.deepseek.com", "DeepSeek"],
  ["api.moonshot.ai", "Moonshot"],
  ["api.moonshot.cn", "Moonshot"],
  ["dashscope-intl.aliyuncs.com", "Alibaba"],
  ["dashscope.aliyuncs.com", "Alibaba"],
  ["api.z.ai", "Z.ai"],
  ["open.bigmodel.cn", "Zhipu"],
  ["api.minimax.io", "MiniMax"],
  ["api.minimax.cn", "MiniMax"],
  ["api.x.ai", "xAI"],
  ["api.groq.com", "Groq"],
  ["api.mistral.ai", "Mistral"],
]

const PROVIDER_LABELS = {
  "openai-codex": "OpenAI Codex",
  "dim-oauth": "DimAgent",
  "grok-build": "Grok Build",
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  xai: "xAI",
  deepseek: "DeepSeek",
  openrouter: "OpenRouter",
  ollama: "Ollama",
  "lm-studio": "LM Studio",
}

function isPositiveSafeInt(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
}

function isPositiveU32(value) {
  return isPositiveSafeInt(value) && value <= MAX_U32
}

function hostOf(url) {
  const m = /^https?:\/\/([^/:?#]+)/i.exec(String(url || "").trim())
  return m ? m[1].toLowerCase() : ""
}

function isMagpieConfig(config) {
  if (!config || typeof config !== "object") return false
  if (typeof config.providerId === "string" && config.providerId.trim().toLowerCase() === "magpie") {
    return true
  }
  if (typeof config.apiKey === "string" && config.apiKey.startsWith("magpie-")) {
    return true
  }
  return false
}

function directVendor(config) {
  if (!config || typeof config !== "object") return ""
  if (config.transportProfile === "dim-oauth") return "DimAgent"
  const providerId = typeof config.providerId === "string" ? config.providerId.trim().toLowerCase() : ""
  if (providerId && PROVIDER_LABELS[providerId]) {
    return PROVIDER_LABELS[providerId]
  }
  const host = hostOf(config.baseURL)
  if (host) {
    for (const [known, vendor] of SERVICE_HOSTS) {
      if (host === known || host.endsWith("." + known)) return vendor
    }
    return ""
  }
  const kind = typeof config.kind === "string" ? config.kind.trim().toLowerCase() : ""
  if (kind && PROVIDER_LABELS[kind]) {
    return PROVIDER_LABELS[kind]
  }
  return ""
}

export function own({ config, model } = {}) {
  const current = typeof model === "string" ? model.trim() : ""
  if (!current) return []
  if (isMagpieConfig(config)) return []
  const direct = directVendor(config)
  return [direct ? { value: current, model: current, direct } : { value: current, model: current }]
}

export function connect({ gateway, model } = {}) {
  return {
    kind: "openai",
    providerId: "magpie",
    baseURL: gateway.v1,
    apiKey: gateway.key,
    compatibilityMode: "compatible",
    credentialRef: null,
    keychainRef: null,
    transportProfile: null,
    accountId: null,
    reasoningEffort: null,
    maxPromptTokens: null,
    contextWindowTokens: isPositiveSafeInt(model?.context) ? model.context : null,
    maxOutputTokens: isPositiveU32(model?.output) ? model.output : null,
  }
}
