// Garante que a API de dispositivos falha fechada em produção quando DEVICE_API_KEY não existe.
const assert = require('node:assert/strict');
const { authorizedDevice } = require('../lib/http');

const saved = { ...process.env };
function run(env, headers = {}) {
  for (const key of ['DEVICE_API_KEY', 'NODE_ENV', 'VERCEL', 'ALLOW_INSECURE_DEVICE']) delete process.env[key];
  Object.assign(process.env, env);
  return authorizedDevice({ headers });
}

try {
  // Com chave configurada: só aceita a chave correta.
  assert.equal(run({ DEVICE_API_KEY: 'chave-de-teste' }, { 'x-device-key': 'chave-de-teste' }), true);
  assert.equal(run({ DEVICE_API_KEY: 'chave-de-teste' }, { 'x-device-key': 'errada' }), false);
  assert.equal(run({ DEVICE_API_KEY: 'chave-de-teste' }), false);
  // Sem chave em produção: rejeita (fail closed).
  assert.equal(run({ NODE_ENV: 'production' }), false);
  assert.equal(run({ VERCEL: '1' }), false);
  // Exceções explícitas: desenvolvimento local ou flag de inseguro.
  assert.equal(run({}), true);
  assert.equal(run({ NODE_ENV: 'production', ALLOW_INSECURE_DEVICE: '1' }), true);
  console.log('Device authentication tests passed');
} finally {
  for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
  Object.assign(process.env, saved);
}
