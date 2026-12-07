// Encrypts a private staff page (kept OUT of this repo) into staffwiki/<name>.enc.
// Usage: PW='the office password' node tools/encrypt-page.mjs /path/to/eklund.html staffwiki/eklund.enc
// The staff wiki derives the same key in the browser: SHA-256('electricace-eklund-v1:' + password), AES-GCM.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';
const [src, out] = process.argv.slice(2);
if(!process.env.PW || !src || !out){ console.error('PW=... node tools/encrypt-page.mjs in.html out.enc'); process.exit(1); }
const raw = await c.subtle.digest('SHA-256', new TextEncoder().encode('electricace-eklund-v1:' + process.env.PW));
const key = await c.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
const iv = c.getRandomValues(new Uint8Array(12));
const ct = new Uint8Array(await c.subtle.encrypt({name: 'AES-GCM', iv}, key, readFileSync(src)));
const b64 = u => Buffer.from(u).toString('base64');
writeFileSync(out, JSON.stringify({v: 1, iv: b64(iv), ct: b64(ct)}));
console.log('wrote', out, ct.length, 'bytes');
