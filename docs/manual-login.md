# Manual sign-in, and opencode on a Mac

For a machine where the proxy can't drive a browser. The sign is a login window that stays on
`about:blank` and this line in the proxy's output:

```
DevTools remote debugging is disallowed by the system admin.
```

Playwright and Selenium both drive Chrome through that interface, so stored credentials and
`M365_ENABLE_INTERACTIVE_APPROVAL=1` fail the same way. The browser is only needed to read the
OAuth code off the redirect, which a person can do by hand.

## 1. Build

```sh
pnpm install
pnpm build
```

## 2. Sign in

```sh
pnpm manual-login
```

The redirect that carries the code forwards at once to a "This is not the right page" notice
(`/common/wrongplace`), and the address with the code is not kept in the browser's history. Read it
from the Network panel:

1. In a new tab of your normal browser open DevTools (`Cmd+Option+I`), go to **Network** and tick
   **Preserve log**.
2. Open the printed link in that tab and sign in, until the "not the right page" notice.
3. Type `nativeclient` in the Network filter, right-click that request, **Copy > Copy URL**. It
   starts with `https://login.microsoftonline.com/common/oauth2/nativeclient?code=`.
4. Paste it into the terminal and press Enter. The code lasts a few minutes.

The token is cached in `~/.config/opencode-m365/msal-cache.json` and the proxy refreshes it
silently from then on. Run the command again when the proxy answers with an authentication error:
your organization's sign-in frequency, a password change or 90 idle days end the refresh token.

A refusal here (`AADSTS53003`, `530084`) is your organization's Conditional Access or token
protection, and nothing in the proxy changes it.

## 3. Start the proxy

```sh
pnpm start:mac
```

Port 4143. [scripts/start-mac.sh](../scripts/start-mac.sh) sets StreamHub with no tool agent, the
Chat backend only, throttle pacing, and `M365_NO_INTERACTIVE=1` so an expired token is an error
and not a browser window. It suits an account without Copilot credits, where the Copilot Studio
agent and the Cowork and Code backends answer nothing. Any of its settings can be set in the
environment first.

```sh
curl localhost:4143/v1/models
curl localhost:4143/v1/chat/completions -H 'Content-Type: application/json' -d '{"model":"claude-auto","messages":[{"role":"user","content":"hi"}]}'
```

## 4. opencode

`~/.config/opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "m365": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "M365 Copilot",
      "options": { "baseURL": "http://127.0.0.1:4143/v1", "apiKey": "not-needed" },
      "models": {
        "claude-auto": { "name": "Opus 5.5 (auto)", "limit": { "context": 500000, "output": 32000 } },
        "gpt-6.2-sol": { "name": "GPT-6.2 Sol", "limit": { "context": 250000, "output": 32000 } },
        "claude-sonnet-5.5": { "name": "Sonnet 5.5 (80 a day)", "limit": { "context": 500000, "output": 32000 } }
      }
    }
  },
  "model": "m365/claude-auto",
  "small_model": "m365/gpt-6.2-sol"
}
```

`claude-auto` needs a premium seat and isn't counted against Opus's daily allowance
([README, Opus](../README.md#opus-claude-opus-claude-opus-48--two-models-one-with-a-small-quota)).
`small_model` names an unmetered model because opencode titles each session with it. Not measured
against a live tenant: opencode's prompt is heavy, so keep skills and MCP servers out of it
([the Disengaged filter](m365-copilot-api.md#the-disengaged-filter)).
