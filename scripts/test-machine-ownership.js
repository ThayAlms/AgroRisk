// R10 (IDOR): o produtor não pode transferir para a própria conta uma máquina de outro cliente.
const assert = require('node:assert/strict');

delete process.env.DATABASE_URL;
const machines = require('../handlers/machines');
const { listMachines } = require('../lib/db');

function call(body, user) {
  return new Promise((resolve) => {
    const response = {
      statusCode: 200, headers: {},
      status(code) { this.statusCode = code; return this; },
      setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
      json(payload) { resolve({ statusCode: this.statusCode, body: payload }); },
    };
    const headers = { origin: 'https://agrorisk.test', host: 'agrorisk.test', 'sec-fetch-site': 'same-origin' };
    machines({ method: 'PUT', headers, query: {}, body, user }, response);
  });
}

(async () => {
  const farmer = { role: 'farmer', sub: 'user-farmer-demo', customerId: 'cust-farm-001' };
  const insurer = { role: 'seguradora', sub: 'user-seguradora-demo', customerId: null };

  // Máquina de outro cliente (cust-farm-003): tentativa de sequestro é bloqueada.
  const hijack = await call({ deviceId: 'trator-hz-11', name: 'Agora é minha' }, farmer);
  assert.equal(hijack.statusCode, 403);
  const all = await listMachines();
  const victim = all.find((machine) => machine.deviceId === 'trator-hz-11');
  assert.equal(victim.customerId, 'cust-farm-003');
  assert.notEqual(victim.name, 'Agora é minha');

  // A própria máquina continua editável e uma máquina nova é criada na conta do produtor.
  const own = await call({ deviceId: 'trator-demo-09', name: 'Trator Talhão Norte (editado)', customerId: 'cust-farm-003' }, farmer);
  assert.equal(own.statusCode, 200);
  assert.equal(own.body.customerId, 'cust-farm-001');
  const created = await call({ deviceId: 'nova-maquina-01', name: 'Nova máquina' }, farmer);
  assert.equal(created.statusCode, 200);
  assert.equal(created.body.customerId, 'cust-farm-001');

  // Validação continua devolvendo 400 com mensagem própria.
  assert.equal((await call({ deviceId: '' }, farmer)).statusCode, 400);

  // A seguradora pode atribuir clientes explicitamente.
  const byInsurer = await call({ deviceId: 'trator-hz-11', name: 'Trator Horizonte 11', customerId: 'cust-farm-003' }, insurer);
  assert.equal(byInsurer.statusCode, 200);
  console.log('Machine ownership (IDOR) tests passed');
})().catch((error) => { console.error(error); process.exit(1); });
