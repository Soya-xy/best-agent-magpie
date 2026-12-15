import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { agent, connect, own } from "./best-agent.agent.js"

// Mirrors apps/native-tui/src/provider.rs Config (#[serde(rename_all = "camelCase", deny_unknown_fields)])
const ALLOWED_PROVIDER_KEYS = new Set([
  "kind",
  "baseURL",
  "model",
  "providerId",
  "apiKey",
  "credentialRef",
  "keychainRef",
  "transportProfile",
  "timeoutMs",
  "compatibilityMode",
  "maxOutputTokens",
  "maxPromptTokens",
  "contextWindowTokens",
  "subagentModels",
  "accountId",
  "reasoningEffort",
])

test("declares Best Agent metadata and paths", () => {
  assert.equal(agent.id, "best-agent")
  assert.equal(agent.name, "Best Agent")
  assert.equal(agent.bin, "best-agent")
  assert.equal(agent.dir, "~/.best-agent")
  assert.equal(agent.config, "~/.best-agent/provider.json")
  assert.equal(agent.model, "model")
  assert.equal(agent.prefix, "")
  assert.equal(agent.effort, true)
  assert.equal(agent.ua, undefined)
  assert.equal(agent.library, undefined)
  assert.match(agent.icon, /^data:image\/svg\+xml;base64,/)
})

test("connect writes OpenAI-compatible Magpie gateway config and clears conflicting OAuth fields", () => {
  const gateway = {
    url: "http://127.0.0.1:3425",
    v1: "http://127.0.0.1:3425/v1",
    key: "magpie-best-agent",
  }
  const out = connect({
    gateway,
    model: {
      id: "dim-oauth/deepseek-v4.1-flash",
      context: 200000,
      output: 16384,
    },
    models: [],
  })

  assert.deepEqual(out, {
    kind: "openai",
    providerId: "magpie",
    baseURL: "http://127.0.0.1:3425/v1",
    apiKey: "magpie-best-agent",
    compatibilityMode: "compatible",
    credentialRef: null,
    keychainRef: null,
    transportProfile: null,
    accountId: null,
    reasoningEffort: null,
    maxPromptTokens: null,
    contextWindowTokens: 200000,
    maxOutputTokens: 16384,
  })

  for (const key of Object.keys(out)) {
    assert.ok(ALLOWED_PROVIDER_KEYS.has(key), `unexpected key for deny_unknown_fields: ${key}`)
  }
})

test("connect tolerates missing or invalid model token limits", () => {
  const gateway = {
    url: "https://gateway.example.test",
    v1: "https://gateway.example.test/v1",
    key: "rotated-key",
  }

  for (const [context, output] of [
    [0, 0],
    [-1, -100],
    [128.5, 4096.2],
    [null, undefined],
    [128000, 0x100000000], // exceeds Rust NonZeroU32
  ]) {
    const out = connect({ gateway, model: { id: "provider/model", context, output } })
    assert.equal(out.baseURL, gateway.v1)
    assert.equal(out.apiKey, gateway.key)
    assert.equal(out.contextWindowTokens, context === 128000 ? 128000 : null)
    assert.equal(out.maxOutputTokens, null)
  }

  const noModel = connect({ gateway })
  assert.equal(noModel.contextWindowTokens, null)
  assert.equal(noModel.maxOutputTokens, null)
})

test("own lists Best Agent's non-Magpie model with vendor and hides Magpie-wired config", () => {
  assert.deepEqual(
    own({
      config: {
        kind: "openai-codex",
        providerId: "openai-codex",
        credentialRef: "oauth:1234",
      },
      model: "gpt-6.1-sol",
    }),
    [{ value: "gpt-6.1-sol", model: "gpt-6.1-sol", direct: "OpenAI Codex" }],
  )

  assert.deepEqual(
    own({
      config: {
        kind: "openai",
        transportProfile: "dim-oauth",
        credentialRef: "oauth:5678",
      },
      model: "deepseek-v4-flash",
    }),
    [{ value: "deepseek-v4-flash", model: "deepseek-v4-flash", direct: "DimAgent" }],
  )

  assert.deepEqual(
    own({
      config: {
        kind: "anthropic",
        apiKey: "sk-ant-test",
      },
      model: "claude-opus-4-5",
    }),
    [{ value: "claude-opus-4-5", model: "claude-opus-4-5", direct: "Anthropic" }],
  )

  assert.deepEqual(
    own({
      config: {
        kind: "openai",
        baseURL: "https://api.deepseek.com/v1",
        apiKey: "sk-ds-test",
      },
      model: "deepseek-chat",
    }),
    [{ value: "deepseek-chat", model: "deepseek-chat", direct: "DeepSeek" }],
  )

  assert.deepEqual(
    own({
      config: {
        kind: "openai",
        baseURL: "https://custom.relay.internal/v1",
        apiKey: "sk-relay",
      },
      model: "custom-model",
    }),
    [{ value: "custom-model", model: "custom-model" }],
  )

  assert.deepEqual(
    own({
      config: {
        kind: "openai",
        providerId: "magpie",
        baseURL: "http://127.0.0.1:3425/v1",
        apiKey: "magpie-best-agent",
      },
      model: "dim-oauth/deepseek-v4.1-flash",
    }),
    [],
  )

  assert.deepEqual(own({ config: {}, model: "" }), [])
})

test("icon.svg avoids WebKit SVG blur filters and matches inlined Data URIs", () => {
  const svg = readFileSync(new URL("./icon.svg", import.meta.url), "utf8").trim()
  const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"))
  const expectedUri = `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`

  assert.doesNotMatch(svg, /<filter\b|<feGaussianBlur\b/)
  assert.doesNotMatch(svg, /<text\b/)
  assert.equal(pkg.magpie.icon, expectedUri)
  assert.equal(agent.icon, expectedUri)
})
