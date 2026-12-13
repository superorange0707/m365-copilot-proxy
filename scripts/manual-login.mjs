#!/usr/bin/env node
// Sign in by hand, with no automated browser: for a managed Chrome whose policy disallows
// remote debugging, where the proxy's own login window stays on about:blank.
//
// Usage (after `pnpm build`):  pnpm manual-login
// Prints a sign-in link. Open it in your normal browser with DevTools > Network open and
// "Preserve log" ticked, sign in, and paste back the URL of the `nativeclient` request
// (…/oauth2/nativeclient?code=…). The browser itself moves on to a "wrong page" notice, so
// the address bar no longer has it. The code lasts a few minutes.
// Costs no M365 turn. Run it again whenever the proxy reports it has no usable token.
import { createInterface } from "node:readline/promises";
import { beginManualLogin } from "../packages/core/dist/index.mjs";

const { authUrl, finish } = await beginManualLogin();
console.log(
  `\nIn a new browser tab open DevTools (Cmd+Option+I), Network, tick "Preserve log".\nThen open this link in that tab and sign in:\n\n${authUrl}\n\nIt ends on "This is not the right page". In Network, filter for nativeclient,\nright-click that request, Copy > Copy URL.\n`,
);
const io = createInterface({ input: process.stdin, output: process.stdout });
const pasted = await io.question("Paste the nativeclient URL: ");
io.close();
try {
  console.log(`\nSigned in as ${await finish(pasted)}. Start the proxy: pnpm start:mac`);
} catch (error) {
  console.error(`\nSign-in failed: ${error.message}`);
  process.exit(1);
}
