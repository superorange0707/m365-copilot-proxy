#!/usr/bin/env bash
# Start the proxy for a coding agent (opencode, pi) on an account without Copilot credits,
# signed in beforehand with `pnpm manual-login`. Usage: pnpm start:mac [port]   (default 4143)
# Every setting can be overridden from the environment.
cd "$(dirname "$0")/.." || exit 1
export M365_NO_INTERACTIVE="${M365_NO_INTERACTIVE-1}"        # never open a browser; fail with a clear auth error
export M365_TRANSPORT="${M365_TRANSPORT-streamhub}"          # no Copilot Studio tool agent
export M365_FORCE_AGENT="${M365_FORCE_AGENT-0}"
export M365_BACKENDS="${M365_BACKENDS-chat}"                 # Cowork and Code charge credits
export M365_AVOID_THROTTLING="${M365_AVOID_THROTTLING-1}"    # pace turns instead of an hour-long throttle
export M365_DEBUG="${M365_DEBUG-1}"
export M365_NO_CODE_INTERPRETER="${M365_NO_CODE_INTERPRETER-1}"
export M365_NO_IMAGE_GEN="${M365_NO_IMAGE_GEN-1}"
export M365_WORK_IQ="${M365_WORK_IQ-0}"                      # use the harness's shell, not work-file search
export M365_HARNESS_PROMPT="${M365_HARNESS_PROMPT-lean}"     # only affects Claude Code and Codex
exec node packages/proxy/bin/m365-proxy.mjs "${1:-4143}"
