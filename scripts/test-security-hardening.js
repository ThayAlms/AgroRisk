// R03 (seed de contas demo em produção) e CSV injection na exportação.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

function demoUserExists(env) {
  const code = "require('./lib/db').getUserByEmail('produtor@agrorisk.demo').then((u) => process.stdout.write(u ? 'sim' : 'nao'))";
  const clean = { ...process.env };
  for (const key of ['DATABASE_URL', 'NODE_ENV', 'VERCEL', 'SEED_DEMO_USERS', 'DEMO_PASSWORD']) delete clean[key];
  return execFileSync(process.execPath, ['-e', code], { cwd: require('node:path').join(__dirname, '..'), env: { ...clean, ...env } }).toString();
}

(async () => {
  // Produção sem flag explícita: contas demo não são criadas nem têm a senha redefinida.
  assert.equal(demoUserExists({ NODE_ENV: 'production' }), 'nao');
  assert.equal(demoUserExists({ VERCEL: '1', DEMO_PASSWORD: 'x' }), 'nao');
  assert.equal(demoUserExists({ VERCEL: '1', SEED_DEMO_USERS: '1' }), 'nao');
  assert.throws(() => demoUserExists({ VERCEL: '1', SEED_DEMO_USERS: '1', DEMO_PASSWORD: 'fraca' }), /12 caracteres/);
  // Produção com flag e senha por variável de ambiente: seed permitido.
  assert.equal(demoUserExists({ VERCEL: '1', SEED_DEMO_USERS: '1', DEMO_PASSWORD: 'Demo-Segura-2026!' }), 'sim');
  // Fora de produção (preview e testes): contas demo disponíveis.
  assert.equal(demoUserExists({}), 'sim');

  // CSV injection: valor de texto iniciado por "=" sai neutralizado com apóstrofo.
  delete process.env.DATABASE_URL;
  const exportCsv = require('../handlers/export.csv');
  const { saveTelemetry } = require('../lib/db');
  const evil = '=HYPERLINK("http://exemplo.invalido")';
  await saveTelemetry(evil, { deviceId: evil, timestamp: new Date().toISOString(), distanceCm: -5, acceleration: { x: 0, y: 0, z: 9.8 } });
  const csv = await new Promise((resolve) => {
    const response = { statusCode: 200, setHeader() {}, status(code) { this.statusCode = code; return this; }, send: resolve, json: resolve };
    exportCsv({ method: 'GET', query: { deviceId: evil }, headers: {} }, response);
  });
  const row = String(csv).split('\r\n')[1];
  assert.ok(row.includes(`"'=HYPERLINK(""http://exemplo.invalido"")"`), row);
  assert.ok(row.includes('"-5"'), 'números negativos não devem ser alterados');
  console.log('Security hardening tests passed');
})().catch((error) => { console.error(error); process.exit(1); });
