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
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCIgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IkJlc3QgQWdlbnQiPgogIDxkZWZzPgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJiZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMTExODI3Ii8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzFmMjkzNyIvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iYWNjZW50IiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMzOGJkZjgiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjODE4Y2Y4Ii8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxNCIgZmlsbD0idXJsKCNiZykiLz4KICA8cGF0aCBkPSJNMTYgMjFsMTEgMTEtMTEgMTEiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhY2NlbnQpIiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgogIDxyZWN0IHg9IjMyIiB5PSIzOCIgd2lkdGg9IjE2IiBoZWlnaHQ9IjUiIHJ4PSIyLjUiIGZpbGw9IiNmOGZhZmMiLz4KPC9zdmc+"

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
