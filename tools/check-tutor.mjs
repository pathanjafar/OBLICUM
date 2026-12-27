// Verify the same public contract as tutor.js without access to provider secrets.
import assert from 'node:assert/strict';

const endpoint = new URL(process.env.TUTOR_API_URL);
const origin = 'https://pathanjafar.github.io';
const preflight = await fetch(endpoint, {
  method: 'OPTIONS', redirect: 'error', signal: AbortSignal.timeout(20000),
  headers: { origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' }
});
assert.equal(preflight.status, 204, 'Chat preflight failed');
assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
assert.match(preflight.headers.get('access-control-allow-methods'), /POST/i);
assert.match(preflight.headers.get('access-control-allow-headers'), /content-type/i);

const reply = await fetch(endpoint, {
  method: 'POST', redirect: 'error', signal: AbortSignal.timeout(85000),
  headers: { origin, 'content-type': 'application/json' },
  body: JSON.stringify({ engine: 'nano', question: 'What is HTML? Answer in one short sentence.' })
});
assert.equal(reply.status, 200, 'Chat request failed');
assert.equal(reply.headers.get('access-control-allow-origin'), origin);
assert.match(reply.headers.get('content-type'), /^application\/x-ndjson/);
const events = (await reply.text()).trim().split('\n').map(line => JSON.parse(line));
assert.ok(!events.some(event => event.error), 'Tutor returned an error');
assert.ok(events.some(event => event.text?.trim()), 'No text in response');
assert.equal(events.at(-1).done, true, 'Incomplete tutor response');
console.log('Verified tutor CORS and a complete model reply.');
