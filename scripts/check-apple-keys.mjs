// Tests the Apple keys before the long build starts. Never prints their values.
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const raw = (name) => (process.env[name] ?? '').trim();
// Accepts the bare Key ID or a file name such as AuthKey_AB12CD34EF.p8.
const keyId = raw('ASC_KEY_ID').match(/(?<![A-Za-z0-9])[A-Z0-9]{10}(?![A-Za-z0-9])/)?.[0] ?? '';
const secret = (name) => (name === 'ASC_KEY_ID' && keyId ? keyId : raw(name));
const problems = [];
const need = (name, ok, hint) => {
  if (!secret(name)) problems.push(`${name} is missing. ${hint}`);
  else if (!ok(secret(name))) problems.push(`${name} does not look right. ${hint}`);
};

need('APPLE_TEAM_ID', (v) => /^[A-Z0-9]{10}$/.test(v), 'It should be 10 letters and numbers.');
need(
  'ASC_KEY_ID',
  (v) => /^[A-Z0-9]{10}$/.test(v),
  `It should be the 10 letters and numbers on the key row. What is there now has ${raw('ASC_KEY_ID').length} characters` +
    `${/[a-z]/.test(raw('ASC_KEY_ID')) ? ', some in small letters' : ''}${/\s/.test(raw('ASC_KEY_ID')) ? ', with spaces or line breaks' : ''}` +
    `${/-/.test(raw('ASC_KEY_ID')) ? ', with dashes' : ''}.`,
);
need('ASC_ISSUER_ID', (v) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v), 'It should be the long code with dashes above the list of keys.');

let key;
need(
  'ASC_KEY_P8',
  (v) => {
    try {
      key = createPrivateKey(v);
      return key.asymmetricKeyType === 'ec';
    } catch {
      return false;
    }
  },
  'It should be everything in the .p8 file, including the BEGIN and END lines.',
);

function stop(messages) {
  for (const m of messages) console.log(`::error::${m}`);
  process.exit(1);
}
if (problems.length) stop(problems);

const b64 = (value) => Buffer.from(value).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const body = [
  b64(JSON.stringify({ alg: 'ES256', kid: secret('ASC_KEY_ID'), typ: 'JWT' })),
  b64(JSON.stringify({ iss: secret('ASC_ISSUER_ID'), iat: now, exp: now + 300, aud: 'appstoreconnect-v1' })),
].join('.');
const token = `${body}.${sign('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;

const bundleId = JSON.parse(readFileSync('app.json', 'utf8')).expo.ios.bundleIdentifier;
const res = await fetch(`https://api.appstoreconnect.apple.com/v1/apps?filter[bundleId]=${bundleId}`, {
  headers: { Authorization: `Bearer ${token}` },
});
if (res.status === 401) {
  stop(['Apple did not accept the keys. ASC_KEY_ID and ASC_KEY_P8 must come from the same key.']);
}
if (!res.ok) stop([`Apple answered with error ${res.status}. An unsigned agreement in App Store Connect can also cause this.`]);
const { data } = await res.json();
if (!data.some((app) => app.attributes.bundleId === bundleId)) {
  stop([`The keys work, but App Store Connect has no app with the bundle ID ${bundleId}. Create it under Apps > New App.`]);
}
console.log('The Apple keys work and the app exists in App Store Connect.');
