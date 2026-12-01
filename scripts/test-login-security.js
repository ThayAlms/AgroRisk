const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const rateLimit = require('../lib/login-rate-limit');

const loginHtml = readFileSync(join(__dirname, '..', 'public', 'login.html'), 'utf8');
const loginScript = readFileSync(join(__dirname, '..', 'public', 'login.js'), 'utf8');
assert.ok(!loginHtml.includes('Proteções de acesso ativas'));
assert.ok(loginHtml.includes('autocomplete="off"'));
assert.ok(!loginHtml.includes('@agrorisk.demo'));
assert.ok(!loginHtml.includes('data-demo='));
assert.ok(loginScript.includes('clearAutofill'));

const request = { headers: { 'x-forwarded-for': '203.0.113.10' } };
const email = 'usuario@exemplo.invalid';
const start = Date.now();

assert.equal(rateLimit.state(request, email, start).allowed, true);
for (let index = 0; index < rateLimit.MAX_FAILURES; index += 1) {
  rateLimit.recordFailure(request, email, start + index);
}
const blocked = rateLimit.state(request, email, start + rateLimit.MAX_FAILURES);
assert.equal(blocked.allowed, false);
assert.ok(blocked.retryAfter > 0);
rateLimit.clear(request, email);

function responseMock() {
  return {
    headers: {}, statusCode: 200, body: null,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
    json(body) { this.body = body; },
  };
}

(async () => {
  const login = require('../handlers/login');
  const statuses = [];
  for (let index = 0; index <= rateLimit.MAX_FAILURES; index += 1) {
    const response = responseMock();
    await login({
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.20' },
      body: { email: 'inexistente@exemplo.invalid', password: 'incorreta' },
    }, response);
    statuses.push(response.statusCode);
    if (response.statusCode === 429) assert.ok(Number(response.headers['retry-after']) > 0);
  }
  assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429]);
  console.log('Login security tests passed');
})().catch((error) => { console.error(error); process.exit(1); });
