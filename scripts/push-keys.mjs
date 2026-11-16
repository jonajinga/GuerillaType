#!/usr/bin/env node
/* A key pair for notifications on people's devices (release 78): the
   VAPID keys the account service signs each notification with (RFC 8292;
   workers/api/src/push/webpush.ts). Made with Node's own WebCrypto, so it
   needs nothing installed.

   Prints the two values to set as Worker secrets, each base64url: the
   public key (65 bytes) and the private key (32 bytes). Nothing is
   written to disk. Make one pair, once; a new pair later turns off
   notifications on every device until each turns them on again.

   Usage: node scripts/push-keys.mjs
   Then, in workers/api (plans/boards.md, "Release 78, as built"):
     npx wrangler secret put VAPID_PUBLIC_KEY
     npx wrangler secret put VAPID_PRIVATE_KEY
     npx wrangler secret put VAPID_SUBJECT      (https://guerillatype.com/) */
import { webcrypto } from "node:crypto";

const subtle = webcrypto.subtle;
const b64url = (bytes) => Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s) => new Uint8Array(Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64"));

const pair = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const jwk = await subtle.exportKey("jwk", pair.privateKey);
const publicKey = b64url(new Uint8Array(await subtle.exportKey("raw", pair.publicKey)));
const privateKey = jwk.d;

/* Check the pair before printing it: sign, and verify with the public
   key as the service will read it. */
const pub = fromB64url(publicKey);
const verifyKey = await subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: b64url(pub.slice(1, 33)), y: b64url(pub.slice(33)) }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
const data = new TextEncoder().encode("guerillatype push keys");
const sig = await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, pair.privateKey, data);
if (pub.length !== 65 || fromB64url(privateKey).length !== 32 || !(await subtle.verify({ name: "ECDSA", hash: "SHA-256" }, verifyKey, sig, data))) {
  console.error("The key pair did not check out. Run this again.");
  process.exit(1);
}

console.log(`VAPID_PUBLIC_KEY=${publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${privateKey}`);
console.log("\nSet each with `npx wrangler secret put <NAME>` in workers/api, and VAPID_SUBJECT to https://guerillatype.com/.");
console.log("Keep the private key nowhere else.");
