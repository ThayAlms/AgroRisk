const assert = require('node:assert/strict');

process.env.APP_SESSION_SECRET = 'test-session-secret-with-enough-entropy';
delete process.env.DATABASE_URL;
// Senha apenas de teste: a senha real das contas demo não fica no repositório.
process.env.DEMO_PASSWORD = 'senha-de-teste-local';

const { authenticate, setSessionCookie, readSession, publicUser } = require('../lib/auth');
const { buildSeguradoraPortfolio } = require('../lib/portfolio');
const { listMachines } = require('../lib/db');

function cookieResponse() {
  return { headers: {}, setHeader(name, value) { this.headers[name.toLowerCase()] = value; } };
}

(async () => {
  const farmer = await authenticate('produtor@agrorisk.demo', process.env.DEMO_PASSWORD);
  const seguradora = await authenticate('seguradora@agrorisk.demo', process.env.DEMO_PASSWORD);
  assert.equal(farmer.role, 'farmer');
  assert.equal(farmer.customerId, 'cust-farm-001');
  assert.equal(seguradora.role, 'seguradora');
  assert.equal(await authenticate('seguradora@agrorisk.demo', 'senha-errada'), null);
  const farmerMachines = await listMachines(farmer.customerId);
  const seguradoraMachines = await listMachines();
  assert.equal(farmerMachines.length, 4);
  assert.equal(seguradoraMachines.length, 7);
  assert.ok(farmerMachines.every((machine) => machine.customerId === farmer.customerId));

  const response = cookieResponse();
  setSessionCookie({ headers: {} }, response, farmer);
  const cookie = response.headers['set-cookie'];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  const session = readSession({ headers: { cookie: cookie.split(';')[0] } });
  assert.deepEqual(publicUser(session), { id: farmer.id, email: farmer.email, name: farmer.name, role: 'farmer', customerId: 'cust-farm-001' });

  const portfolio = await buildSeguradoraPortfolio();
  assert.equal(portfolio.contractors.length, 4);
  assert.equal(portfolio.summary.activeContractors, 4);
  assert.equal(portfolio.summary.openClaims, 3);
  assert.ok(portfolio.summary.exposure > 0);
  assert.equal(portfolio.demoData, true);
  assert.equal(portfolio.contractors[0].risk.level, 'ALTO');
  assert.ok(portfolio.contractors.every((customer) => customer.machineCount >= 1));
  console.log('Authentication and insurer portfolio tests passed');
})().catch((error) => { console.error(error); process.exitCode = 1; });
