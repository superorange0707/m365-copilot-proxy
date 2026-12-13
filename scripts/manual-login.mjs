#!/usr/bin/env node
// Sign in by hand, with no automated browser: for a managed Chrome whose policy disallows
// remote debugging, where the proxy's own login window stays on about:blank.
//
// Usage (after `pnpm build`):  pnpm manual-login
// Prints a sign-in link. Open it in your normal browser, sign in, and paste back the address
// of the blank page it ends on (…/oauth2/nativeclient?code=…). The code lasts a few minutes.
// Costs no M365 turn. Run it again whenever the proxy reports it has no usable token.
import { createInterface } from "node:readline/promises";
import { beginManualLogin } from "../packages/core/dist/index.mjs";

const { authUrl, finish } = await beginManualLogin();
console.log(`\nOpen this link in your browser and sign in:\n\n${authUrl}\n`);
const io = createInterface({ input: process.stdin, output: process.stdout });
const pasted = await io.question("Paste the address of the blank page it ends on: ");
io.close();
try {
  console.log(`\nSigned in as ${await finish(pasted)}. Start the proxy: pnpm start:mac`);
} catch (error) {
  console.error(`\nSign-in failed: ${error.message}`);
  process.exit(1);
}
