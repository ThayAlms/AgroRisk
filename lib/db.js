const DEFAULT_CONFIG = {
  geofence: { latitude: -23.56318, longitude: -46.65409, radiusMeters: 400 },
  distanceAlertCm: 30,
  tiltAlertDegrees: 15,
  dangerZones: { warningDistanceMeters: 150, criticalDistanceMeters: 60 },
};

// Senha das contas de demonstração. Não fica versionada. Em produção as contas
// demo só são criadas/redefinidas com SEED_DEMO_USERS=1 e DEMO_PASSWORD definidos;
// caso contrário o seed não toca em app_users (não sobrescreve senhas a cada
// ensureSchema). Fora de produção (preview local e testes) usa um valor apenas local.
const LOCAL_DEMO_PASSWORD = 'agrorisk-local';
function isProduction() {
  return process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
}
function isStrongDemoPassword(password) {
  const value = String(password || '');
  return value.length >= 12
    && /[a-z]/.test(value)
    && /[A-Z]/.test(value)
    && /\d/.test(value)
    && /[^A-Za-z0-9]/.test(value);
}
function demoPassword() {
  if (isProduction()) {
    if (process.env.SEED_DEMO_USERS !== '1' || !process.env.DEMO_PASSWORD) return null;
    if (!isStrongDemoPassword(process.env.DEMO_PASSWORD)) {
      throw new Error('DEMO_PASSWORD deve ter ao menos 12 caracteres, com maiúscula, minúscula, número e símbolo');
    }
    return process.env.DEMO_PASSWORD;
  }
  return process.env.DEMO_PASSWORD || LOCAL_DEMO_PASSWORD;
}
const DEMO_CUSTOMERS = [
  { id: 'cust-farm-001', name: 'Fazenda Santa Helena', ownerName: 'Rafael Almeida', email: 'produtor@agrorisk.demo', document: '***.482.***-**', city: 'Sorriso', state: 'MT', hectares: 4280, manager: 'Camila Rocha', status: 'active' },
  { id: 'cust-farm-002', name: 'Grupo Vale Verde', ownerName: 'Ana Prado', email: 'ana.prado@valeverde.demo', document: '**.***.731/****-**', city: 'Lucas do Rio Verde', state: 'MT', hectares: 7350, manager: 'Camila Rocha', status: 'active' },
  { id: 'cust-farm-003', name: 'Agropecuária Horizonte', ownerName: 'Carlos Mendonça', email: 'carlos@horizonte.demo', document: '**.***.905/****-**', city: 'Rio Verde', state: 'GO', hectares: 5920, manager: 'Eduardo Mota', status: 'active' },
  { id: 'cust-farm-004', name: 'Fazenda Boa Safra', ownerName: 'Fernanda Costa', email: 'fernanda@boasafra.demo', document: '***.927.***-**', city: 'Luís Eduardo Magalhães', state: 'BA', hectares: 3150, manager: 'Eduardo Mota', status: 'active' },
];
const DEMO_POLICIES = [
  { id: 'pol-001', customerId: 'cust-farm-001', number: 'AGR-2026-00184', coverage: 'Máquinas, incêndio e responsabilidade civil', insured: 18750000, premium: 412500, deductible: 750000, starts: '2026-01-01', ends: '2026-12-31', status: 'active' },
  { id: 'pol-002', customerId: 'cust-farm-002', number: 'AGR-2026-00231', coverage: 'Patrimônio rural e máquinas', insured: 32600000, premium: 695000, deductible: 1200000, starts: '2026-02-15', ends: '2027-02-14', status: 'active' },
  { id: 'pol-003', customerId: 'cust-farm-003', number: 'AGR-2026-00307', coverage: 'Máquinas e interrupção operacional', insured: 24100000, premium: 538000, deductible: 900000, starts: '2026-03-01', ends: '2027-02-28', status: 'active' },
  { id: 'pol-004', customerId: 'cust-farm-004', number: 'AGR-2026-00412', coverage: 'Patrimônio rural, máquinas e incêndio', insured: 14800000, premium: 326000, deductible: 600000, starts: '2026-04-10', ends: '2027-04-09', status: 'active' },
];
const DEMO_CLAIMS = [
  { id: 'evt-001', customerId: 'cust-farm-002', deviceId: 'pulverizador-vv-03', number: null, kind: 'Possível tombamento', occurredAt: '2026-09-09T14:32:00Z', loss: 680000, status: 'triage', confidence: 86, source: 'telemetry', summary: 'Inclinação crítica combinada com desaceleração abrupta.' },
  { id: 'evt-002', customerId: 'cust-farm-003', deviceId: 'trator-hz-11', number: 'SIN-2026-00842', kind: 'Colisão com obstáculo', occurredAt: '2026-09-07T18:14:00Z', loss: 410000, status: 'investigating', confidence: 72, source: 'telemetry', summary: 'Proximidade crítica e acionamento contínuo do alarme físico.' },
  { id: 'evt-003', customerId: 'cust-farm-001', deviceId: 'colheitadeira-01', number: null, kind: 'Desvio operacional', occurredAt: '2026-09-10T16:48:00Z', loss: 145000, status: 'monitoring', confidence: 61, source: 'risk-engine', summary: 'Recorrência de risco médio sem confirmação de dano material.' },
];
const DEMO_RISKS = [
  { customerId: 'cust-farm-001', score: 48, level: 'MEDIO', reason: 'Recorrência de alertas operacionais na colheitadeira monitorada.' },
  { customerId: 'cust-farm-002', score: 78, level: 'ALTO', reason: 'Inclinação crítica e possível evento de tombamento em triagem.' },
  { customerId: 'cust-farm-003', score: 64, level: 'ALTO', reason: 'Sinistro em investigação com exposição operacional persistente.' },
  { customerId: 'cust-farm-004', score: 22, level: 'BAIXO', reason: 'Operação dentro dos parâmetros contratados.' },
];
const DEMO_MACHINES = [
  {
    deviceId: 'trator-demo-09', name: 'Trator Talhão Norte', type: 'Trator', model: 'John Deere 8R 410', farmName: 'Fazenda Santa Helena', operator: 'Marcos Vieira',
    notes: 'Cenário demonstrativo: operação interrompida para inspeção.', scenario: 'Possível tombamento em terreno inclinado',
    telemetry: { demo: true, timestamp: '2026-09-11T10:20:00Z', distanceCm: 24, speedKmh: 16.2, buzzer: true, stability: { maximumAngle: 18.4 }, environment: { temperatureC: 41.8, humidityPercent: 74 }, gps: { valid: true, latitude: -12.545, longitude: -55.721 }, geofence: { inside: false }, danger: { level: 'critical' }, risk: { score: 92, level: 'ALTO', factors: [{ code: 'tilt-critical', label: 'Inclinação crítica', points: 25 }, { code: 'obstacle-critical', label: 'Obstáculo crítico', points: 30 }, { code: 'outside-geofence', label: 'Fora da área autorizada', points: 10 }, { code: 'speed-high', label: 'Velocidade alta', points: 10 }], alerts: ['Parar o equipamento e verificar estabilidade do terreno'], evaluatedAt: '2026-09-11T10:20:00Z' } },
  },
  {
    deviceId: 'pulverizador-demo-04', name: 'Pulverizador Setor Leste', type: 'Pulverizador', model: 'Case IH Patriot 350', farmName: 'Fazenda Santa Helena', operator: 'Juliana Nunes',
    notes: 'Cenário demonstrativo: acompanhar inclinação e distância frontal.', scenario: 'Condução próxima a obstáculo com inclinação elevada',
    telemetry: { demo: true, timestamp: '2026-09-11T10:14:00Z', distanceCm: 68, speedKmh: 7.4, buzzer: false, stability: { maximumAngle: 11.8 }, environment: { temperatureC: 36.2, humidityPercent: 68 }, gps: { valid: true, latitude: -12.548, longitude: -55.716 }, geofence: { inside: true }, danger: { level: 'safe' }, risk: { score: 43, level: 'MEDIO', factors: [{ code: 'obstacle-near', label: 'Obstáculo próximo', points: 20 }, { code: 'tilt-high', label: 'Inclinação elevada', points: 15 }, { code: 'temperature-warning', label: 'Temperatura em atenção', points: 8 }], alerts: ['Reduzir velocidade e acompanhar a inclinação'], evaluatedAt: '2026-09-11T10:14:00Z' } },
  },
  {
    deviceId: 'plantadeira-demo-02', name: 'Plantadeira Linha Sul', type: 'Plantadeira', model: 'Valtra Momentum', farmName: 'Fazenda Santa Helena', operator: 'João Batista',
    notes: 'Cenário demonstrativo: operação estável e dentro da área.', scenario: 'Operação preventiva dentro dos parâmetros',
    telemetry: { demo: true, timestamp: '2026-09-11T10:08:00Z', distanceCm: 124, speedKmh: 6.1, buzzer: false, stability: { maximumAngle: 4.2 }, environment: { temperatureC: 29.1, humidityPercent: 61 }, gps: { valid: true, latitude: -12.552, longitude: -55.712 }, geofence: { inside: true }, danger: { level: 'safe' }, risk: { score: 10, level: 'BAIXO', factors: [{ code: 'obstacle-warning', label: 'Obstáculo em atenção', points: 10 }], alerts: ['Manter rotina preventiva'], evaluatedAt: '2026-09-11T10:08:00Z' } },
  },
  {
    deviceId: 'colheitadeira-demo-reserva', name: 'Colheitadeira Reserva 03', type: 'Colheitadeira', model: 'New Holland CR7.90', farmName: 'Fazenda Santa Helena', operator: 'Não atribuído',
    notes: 'Cenário demonstrativo: equipamento sem comunicação.', scenario: 'Telemetria interrompida — diagnóstico de conectividade', telemetry: null,
  },
  {
    customerId: 'cust-farm-002', deviceId: 'pulverizador-vv-03', name: 'Pulverizador Central 03', type: 'Pulverizador', model: 'Massey Ferguson MF 9335', farmName: 'Grupo Vale Verde', operator: 'Pedro Lima',
    notes: 'Cenário da seguradora: possível tombamento encaminhado à triagem.', scenario: 'Pico de inclinação seguido de desaceleração abrupta',
    telemetry: { demo: true, timestamp: '2026-09-11T09:52:00Z', distanceCm: 52, speedKmh: 12.6, buzzer: true, stability: { maximumAngle: 17.2 }, environment: { temperatureC: 34.6, humidityPercent: 70 }, gps: { valid: true, latitude: -13.058, longitude: -55.918 }, geofence: { inside: true }, danger: { level: 'warning' }, risk: { score: 78, level: 'ALTO', factors: [{ code: 'tilt-critical', label: 'Inclinação crítica', points: 25 }, { code: 'obstacle-near', label: 'Obstáculo próximo', points: 20 }, { code: 'speed-warning', label: 'Velocidade elevada', points: 5 }, { code: 'danger-zone-warning', label: 'Proximidade de zona perigosa', points: 8 }], alerts: ['Interromper operação e preservar os registros'], evaluatedAt: '2026-09-11T09:52:00Z' } },
  },
  {
    customerId: 'cust-farm-003', deviceId: 'trator-hz-11', name: 'Trator Horizonte 11', type: 'Trator', model: 'Case IH Magnum 400', farmName: 'Agropecuária Horizonte', operator: 'Lucas Reis',
    notes: 'Cenário da seguradora: indício de colisão sob investigação.', scenario: 'Proximidade crítica com acionamento prolongado do alarme',
    telemetry: { demo: true, timestamp: '2026-09-11T09:41:00Z', distanceCm: 27, speedKmh: 9.8, buzzer: true, stability: { maximumAngle: 8.1 }, environment: { temperatureC: 33.1, humidityPercent: 66 }, gps: { valid: true, latitude: -17.792, longitude: -50.919 }, geofence: { inside: true }, danger: { level: 'safe' }, risk: { score: 64, level: 'ALTO', factors: [{ code: 'obstacle-critical', label: 'Obstáculo crítico', points: 30 }, { code: 'tilt-warning', label: 'Inclinação em atenção', points: 5 }, { code: 'buzzer-active', label: 'Alarme físico acionado', points: 10 }], alerts: ['Validar possível impacto e relato do operador'], evaluatedAt: '2026-09-11T09:41:00Z' } },
  },
  {
    customerId: 'cust-farm-004', deviceId: 'colheitadeira-bs-02', name: 'Colheitadeira Boa Safra 02', type: 'Colheitadeira', model: 'New Holland CR 8.90', farmName: 'Fazenda Boa Safra', operator: 'Renato Souza',
    notes: 'Cenário da seguradora: referência de operação estável.', scenario: 'Operação regular dentro da área segurada',
    telemetry: { demo: true, timestamp: '2026-09-11T09:30:00Z', distanceCm: 180, speedKmh: 7.2, buzzer: false, stability: { maximumAngle: 5.4 }, environment: { temperatureC: 30.2, humidityPercent: 58 }, gps: { valid: true, latitude: -12.095, longitude: -45.786 }, geofence: { inside: true }, danger: { level: 'safe' }, risk: { score: 12, level: 'BAIXO', factors: [{ code: 'normal', label: 'Operação dentro dos parâmetros', points: 0 }], alerts: ['Manter rotina preventiva'], evaluatedAt: '2026-09-11T09:30:00Z' } },
  },
];

const memory = globalThis.__agroRiskMemory || {
  telemetry: [], configs: new Map(), logs: [], zones: [], commands: new Map(), locations: new Map(), machines: new Map(), users: new Map(), eventLabels: [], weather: new Map(), pushSubscriptions: new Map(), telegramRecipients: new Map(), telegramCodes: new Map(),
};
globalThis.__agroRiskMemory = memory;
if (!memory.machines) memory.machines = new Map();
if (!memory.users) memory.users = new Map();
if (!memory.eventLabels) memory.eventLabels = [];
if (!memory.weather) memory.weather = new Map();
if (!memory.pushSubscriptions) memory.pushSubscriptions = new Map();
if (!memory.telegramRecipients) memory.telegramRecipients = new Map();
if (!memory.telegramCodes) memory.telegramCodes = new Map();

let sqlClient;
let schemaPromise;

function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

function sql() {
  if (!sqlClient) {
    const { neon } = require('@neondatabase/serverless');
    sqlClient = neon(process.env.DATABASE_URL);
  }
  return sqlClient;
}

async function seedDemoData(query) {
  const { hashPassword } = require('./security');
  for (const customer of DEMO_CUSTOMERS) {
    await query`INSERT INTO insurance_customers
      (id, name, owner_name, email, document_masked, city, state, hectares, status, account_manager)
      VALUES (${customer.id}, ${customer.name}, ${customer.ownerName}, ${customer.email}, ${customer.document}, ${customer.city}, ${customer.state}, ${customer.hectares}, 'active', ${customer.manager})
      ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, owner_name=EXCLUDED.owner_name, email=EXCLUDED.email,
        document_masked=EXCLUDED.document_masked, city=EXCLUDED.city, state=EXCLUDED.state,
        hectares=EXCLUDED.hectares, account_manager=EXCLUDED.account_manager`;
  }

  const demoUsers = [
    { id: 'user-farmer-demo', email: 'produtor@agrorisk.demo', name: 'Rafael Almeida', role: 'farmer', customerId: 'cust-farm-001' },
    { id: 'user-seguradora-demo', email: 'seguradora@agrorisk.demo', name: 'Equipe Seguradora Agro', role: 'seguradora', customerId: null },
  ];
  const password = demoPassword();
  for (const user of password ? demoUsers : []) {
    const passwordHash = hashPassword(password);
    await query`INSERT INTO app_users (id, email, name, role, customer_id, password_hash, active)
      VALUES (${user.id}, ${user.email}, ${user.name}, ${user.role}, ${user.customerId}, ${passwordHash}, TRUE)
      ON CONFLICT (id) DO UPDATE SET email=EXCLUDED.email, name=EXCLUDED.name, role=EXCLUDED.role,
        customer_id=EXCLUDED.customer_id, password_hash=EXCLUDED.password_hash, active=TRUE`;
  }

  for (const policy of DEMO_POLICIES) {
    await query`INSERT INTO insurance_policies
      (id, customer_id, policy_number, coverage, insured_value, annual_premium, deductible, starts_at, ends_at, status)
      VALUES (${policy.id}, ${policy.customerId}, ${policy.number}, ${policy.coverage}, ${policy.insured}, ${policy.premium}, ${policy.deductible}, ${policy.starts}, ${policy.ends}, 'active')
      ON CONFLICT (id) DO UPDATE SET coverage=EXCLUDED.coverage, insured_value=EXCLUDED.insured_value,
        annual_premium=EXCLUDED.annual_premium, deductible=EXCLUDED.deductible,
        starts_at=EXCLUDED.starts_at, ends_at=EXCLUDED.ends_at, status=EXCLUDED.status`;
  }

  for (const claim of DEMO_CLAIMS) {
    await query`INSERT INTO insurance_claims
      (id, customer_id, device_id, claim_number, kind, occurred_at, estimated_loss, status, confidence, source, summary)
      VALUES (${claim.id}, ${claim.customerId}, ${claim.deviceId}, ${claim.number}, ${claim.kind}, ${claim.occurredAt}, ${claim.loss}, ${claim.status}, ${claim.confidence}, ${claim.source}, ${claim.summary})
      ON CONFLICT (id) DO UPDATE SET estimated_loss=EXCLUDED.estimated_loss, status=EXCLUDED.status,
        confidence=EXCLUDED.confidence, summary=EXCLUDED.summary`;
  }

  for (const risk of DEMO_RISKS) {
    await query`INSERT INTO customer_risk_snapshots (customer_id, score, level, reason, evaluated_at)
      VALUES (${risk.customerId}, ${risk.score}, ${risk.level}, ${risk.reason}, NOW())
      ON CONFLICT (customer_id) DO UPDATE SET score=EXCLUDED.score, level=EXCLUDED.level,
        reason=EXCLUDED.reason, evaluated_at=EXCLUDED.evaluated_at`;
  }
  for (const machine of DEMO_MACHINES) {
    await query`INSERT INTO machines (device_id, name, machine_type, model, farm_name, customer_id, current_operator, notes, active, updated_at)
      VALUES (${machine.deviceId}, ${machine.name}, ${machine.type}, ${machine.model}, ${machine.farmName}, ${machine.customerId || 'cust-farm-001'}, ${machine.operator}, ${machine.notes}, TRUE, NOW())
      ON CONFLICT (device_id) DO UPDATE SET name=EXCLUDED.name, machine_type=EXCLUDED.machine_type,
        model=EXCLUDED.model, farm_name=EXCLUDED.farm_name, customer_id=EXCLUDED.customer_id,
        current_operator=EXCLUDED.current_operator, notes=EXCLUDED.notes, active=TRUE, updated_at=NOW()`;
    if (machine.telemetry) {
      const payload = JSON.stringify({ ...machine.telemetry, deviceId: machine.deviceId, demoScenario: machine.scenario });
      await query`INSERT INTO telemetry (device_id, recorded_at, payload)
        SELECT ${machine.deviceId}, ${machine.telemetry.timestamp}, ${payload}::jsonb
        WHERE NOT EXISTS (SELECT 1 FROM telemetry WHERE device_id = ${machine.deviceId})`;
    }
  }
  await query`UPDATE machines SET customer_id = 'cust-farm-001' WHERE customer_id IS NULL`;
}

async function ensureSchema() {
  if (!hasDatabase()) return;
  if (!schemaPromise) schemaPromise = (async () => {
    const query = sql();
    await query`CREATE TABLE IF NOT EXISTS telemetry (
      id BIGSERIAL PRIMARY KEY,
      device_id TEXT NOT NULL,
      recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      payload JSONB NOT NULL
    )`;
    await query`CREATE INDEX IF NOT EXISTS telemetry_device_time_idx ON telemetry (device_id, recorded_at DESC)`;
    await query`CREATE TABLE IF NOT EXISTS machines (
      device_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      machine_type TEXT NOT NULL DEFAULT 'Máquina agrícola',
      model TEXT,
      farm_name TEXT,
      customer_id TEXT,
      current_operator TEXT,
      notes TEXT,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`ALTER TABLE machines ADD COLUMN IF NOT EXISTS customer_id TEXT`;
    await query`CREATE TABLE IF NOT EXISTS model_registry (
      version TEXT PRIMARY KEY,
      algorithm TEXT NOT NULL,
      target TEXT NOT NULL,
      status TEXT NOT NULL,
      feature_names JSONB NOT NULL,
      dataset_hash TEXT NOT NULL,
      dataset_rows INTEGER NOT NULL,
      training_started_at TIMESTAMPTZ,
      training_ended_at TIMESTAMPTZ,
      validation_metrics JSONB NOT NULL,
      artifact JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE INDEX IF NOT EXISTS model_registry_status_idx ON model_registry (status, created_at DESC)`;
    await query`CREATE TABLE IF NOT EXISTS device_configs (
      device_id TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE TABLE IF NOT EXISTS safety_logs (
      id BIGSERIAL PRIMARY KEY,
      device_id TEXT NOT NULL,
      recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      severity TEXT NOT NULL,
      event_type TEXT NOT NULL,
      message TEXT NOT NULL,
      details JSONB NOT NULL DEFAULT '{}'::jsonb
    )`;
    await query`CREATE INDEX IF NOT EXISTS safety_logs_device_time_idx ON safety_logs (device_id, recorded_at DESC)`;
    await query`CREATE TABLE IF NOT EXISTS danger_zones (
      id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      geometry JSONB NOT NULL,
      warning_m INTEGER NOT NULL DEFAULT 150,
      critical_m INTEGER NOT NULL DEFAULT 60,
      enabled BOOLEAN NOT NULL DEFAULT TRUE,
      source TEXT NOT NULL DEFAULT 'manual',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE INDEX IF NOT EXISTS danger_zones_device_idx ON danger_zones (device_id, enabled)`;
    await query`CREATE TABLE IF NOT EXISTS device_commands (
      device_id TEXT PRIMARY KEY,
      buzzer_active BOOLEAN NOT NULL DEFAULT FALSE,
      reason TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE TABLE IF NOT EXISTS device_locations (
      device_id TEXT PRIMARY KEY,
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      accuracy_m DOUBLE PRECISION,
      source TEXT NOT NULL,
      recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE TABLE IF NOT EXISTS insurance_customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      email TEXT NOT NULL,
      document_masked TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      hectares INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      account_manager TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE TABLE IF NOT EXISTS app_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('farmer', 'seguradora')),
      customer_id TEXT REFERENCES insurance_customers(id),
      password_hash TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    // Migração do perfil corporativo: bancos criados antes da Sprint 4 usavam outro
    // nome de papel. Troca a restrição e converte qualquer papel não-produtor.
    await query`ALTER TABLE app_users DROP CONSTRAINT IF EXISTS app_users_role_check`;
    await query`UPDATE app_users SET role = 'seguradora' WHERE role NOT IN ('farmer', 'seguradora')`;
    await query`ALTER TABLE app_users ADD CONSTRAINT app_users_role_check CHECK (role IN ('farmer', 'seguradora'))`;
    await query`CREATE TABLE IF NOT EXISTS insurance_policies (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES insurance_customers(id),
      policy_number TEXT UNIQUE NOT NULL,
      coverage TEXT NOT NULL,
      insured_value NUMERIC(14,2) NOT NULL,
      annual_premium NUMERIC(14,2) NOT NULL,
      deductible NUMERIC(14,2) NOT NULL,
      starts_at DATE NOT NULL,
      ends_at DATE NOT NULL,
      status TEXT NOT NULL DEFAULT 'active'
    )`;
    await query`CREATE TABLE IF NOT EXISTS insurance_claims (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES insurance_customers(id),
      device_id TEXT,
      claim_number TEXT UNIQUE,
      kind TEXT NOT NULL,
      occurred_at TIMESTAMPTZ NOT NULL,
      estimated_loss NUMERIC(14,2) NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      confidence INTEGER,
      source TEXT NOT NULL DEFAULT 'telemetry',
      summary TEXT NOT NULL
    )`;
    await query`CREATE TABLE IF NOT EXISTS customer_risk_snapshots (
      customer_id TEXT PRIMARY KEY REFERENCES insurance_customers(id),
      score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
      level TEXT NOT NULL CHECK (level IN ('BAIXO', 'MEDIO', 'ALTO', 'SEM_SINAL')),
      reason TEXT NOT NULL,
      evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE TABLE IF NOT EXISTS event_labels (
      id BIGSERIAL PRIMARY KEY,
      device_id TEXT NOT NULL,
      customer_id TEXT NOT NULL REFERENCES insurance_customers(id),
      event_at TIMESTAMPTZ NOT NULL,
      event_type TEXT NOT NULL,
      outcome TEXT NOT NULL,
      severity TEXT NOT NULL,
      damage_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
      notes TEXT,
      source TEXT NOT NULL DEFAULT 'human',
      verification_status TEXT NOT NULL DEFAULT 'pending',
      reported_by TEXT NOT NULL,
      verified_by TEXT,
      verified_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await query`CREATE INDEX IF NOT EXISTS event_labels_device_time_idx ON event_labels (device_id, event_at DESC)`;
    await query`CREATE INDEX IF NOT EXISTS event_labels_verification_idx ON event_labels (verification_status, source, event_at DESC)`;
    await query`CREATE TABLE IF NOT EXISTS weather_context (
      device_id TEXT NOT NULL,
      observed_date DATE NOT NULL,
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      source TEXT NOT NULL,
      payload JSONB NOT NULL,
      fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (device_id, observed_date, source)
    )`;
    await query`CREATE TABLE IF NOT EXISTS push_subscriptions (
      endpoint TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      user_id TEXT,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_notified_at TIMESTAMPTZ,
      last_severity TEXT
    )`;
    await query`CREATE INDEX IF NOT EXISTS push_subscriptions_device_idx ON push_subscriptions (device_id)`;
    await query`CREATE TABLE IF NOT EXISTS telegram_recipients (
      chat_id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      operator_name TEXT,
      username TEXT,
      linked_by TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_notified_at TIMESTAMPTZ,
      last_severity TEXT
    )`;
    await query`CREATE INDEX IF NOT EXISTS telegram_recipients_device_idx ON telegram_recipients (device_id)`;
    await query`CREATE TABLE IF NOT EXISTS telegram_link_codes (
      code TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      operator_name TEXT,
      created_by TEXT,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ
    )`;
    await seedDemoData(query);
  })();
  return schemaPromise;
}

async function getConfig(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return memory.configs.get(deviceId) || structuredClone(DEFAULT_CONFIG);
  const rows = await sql()`SELECT payload FROM device_configs WHERE device_id = ${deviceId}`;
  return rows[0]?.payload || structuredClone(DEFAULT_CONFIG);
}

async function saveConfig(deviceId, config) {
  await ensureSchema();
  if (!hasDatabase()) { memory.configs.set(deviceId, config); return config; }
  const json = JSON.stringify(config);
  await sql()`INSERT INTO device_configs (device_id, payload, updated_at) VALUES (${deviceId}, ${json}::jsonb, NOW())
    ON CONFLICT (device_id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`;
  return config;
}

async function saveTelemetry(deviceId, payload) {
  await ensureSchema();
  if (!hasDatabase()) {
    memory.telemetry.push({ deviceId, recordedAt: payload.timestamp || new Date().toISOString(), payload });
    if (memory.telemetry.length > 2000) memory.telemetry.shift();
    return payload;
  }
  const json = JSON.stringify(payload);
  await sql()`INSERT INTO telemetry (device_id, recorded_at, payload) VALUES (${deviceId}, ${payload.timestamp || new Date().toISOString()}, ${json}::jsonb)`;
  return payload;
}

async function getLatestTelemetry(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return memory.telemetry.filter((row) => row.deviceId === deviceId).at(-1)?.payload || null;
  const rows = await sql()`SELECT payload FROM telemetry WHERE device_id = ${deviceId} ORDER BY recorded_at DESC LIMIT 1`;
  return rows[0]?.payload || null;
}

async function listTelemetry(deviceId, limit = 50) {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 500);
  if (!hasDatabase()) return memory.telemetry.filter((row) => row.deviceId === deviceId).slice(-safeLimit).map((row) => row.payload);
  const rows = await sql()`SELECT payload FROM telemetry WHERE device_id = ${deviceId} ORDER BY recorded_at DESC LIMIT ${safeLimit}`;
  return rows.reverse().map((row) => row.payload);
}

async function listTelemetryDataset(limit = 50000) {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(Number(limit) || 50000, 100), 200000);
  if (!hasDatabase()) return memory.telemetry.slice(-safeLimit).map((row) => ({ deviceId: row.deviceId, recordedAt: row.recordedAt, payload: row.payload }));
  const rows = await sql()`SELECT device_id, recorded_at, payload FROM telemetry ORDER BY recorded_at ASC LIMIT ${safeLimit}`;
  return rows.map((row) => ({ deviceId: row.device_id, recordedAt: row.recorded_at, payload: row.payload }));
}

function modelFromRow(row) {
  if (!row) return null;
  return {
    version: row.version, algorithm: row.algorithm, target: row.target, status: row.status,
    featureNames: row.feature_names, datasetHash: row.dataset_hash, datasetRows: row.dataset_rows,
    trainingStartedAt: row.training_started_at, trainingEndedAt: row.training_ended_at,
    validationMetrics: row.validation_metrics, artifact: row.artifact, createdAt: row.created_at,
  };
}

async function saveModelVersion(model) {
  await ensureSchema();
  if (!hasDatabase()) {
    memory.models = memory.models || new Map();
    if (model.status === 'active') for (const item of memory.models.values()) if (item.status === 'active' && item.target === model.target) item.status = 'archived';
    memory.models.set(model.version, structuredClone(model));
    return model;
  }
  if (model.status === 'active') await sql()`UPDATE model_registry SET status = 'archived' WHERE status = 'active' AND target = ${model.target}`;
  const features = JSON.stringify(model.featureNames); const metrics = JSON.stringify(model.validationMetrics); const artifact = JSON.stringify(model.artifact);
  const rows = await sql()`INSERT INTO model_registry
    (version, algorithm, target, status, feature_names, dataset_hash, dataset_rows, training_started_at, training_ended_at, validation_metrics, artifact)
    VALUES (${model.version}, ${model.algorithm}, ${model.target}, ${model.status}, ${features}::jsonb, ${model.datasetHash}, ${model.datasetRows}, ${model.trainingStartedAt}, ${model.trainingEndedAt}, ${metrics}::jsonb, ${artifact}::jsonb)
    ON CONFLICT (version) DO UPDATE SET status=EXCLUDED.status, validation_metrics=EXCLUDED.validation_metrics, artifact=EXCLUDED.artifact
    RETURNING *`;
  return modelFromRow(rows[0]);
}

async function getActiveModel(target = null) {
  await ensureSchema();
  if (!hasDatabase()) {
    const models = [...(memory.models?.values() || [])].filter((model) => model.status === 'active' && (!target || model.target === target));
    return models.at(-1) || null;
  }
  const rows = target
    ? await sql()`SELECT * FROM model_registry WHERE status = 'active' AND target = ${target} ORDER BY created_at DESC LIMIT 1`
    : await sql()`SELECT * FROM model_registry WHERE status = 'active' ORDER BY created_at DESC LIMIT 1`;
  return modelFromRow(rows[0]);
}

async function getLatestModel(target = null) {
  await ensureSchema();
  if (!hasDatabase()) {
    const models = [...(memory.models?.values() || [])].filter((model) => !target || model.target === target);
    return models.at(-1) || null;
  }
  const rows = target
    ? await sql()`SELECT * FROM model_registry WHERE target = ${target} ORDER BY created_at DESC LIMIT 1`
    : await sql()`SELECT * FROM model_registry ORDER BY created_at DESC LIMIT 1`;
  return modelFromRow(rows[0]);
}

async function addAnalysisAuditLog(deviceId, details) {
  const fingerprint = details.fingerprint;
  await ensureSchema();
  if (!hasDatabase()) {
    const found = memory.logs.find((entry) => entry.deviceId === deviceId && entry.type === 'ai-explanation' && entry.details?.fingerprint === fingerprint);
    return found || addSafetyLog(deviceId, 'info', 'ai-explanation', 'Explicação analítica gerada', details);
  }
  const found = await sql()`SELECT id, recorded_at, severity, event_type, message, details FROM safety_logs
    WHERE device_id = ${deviceId} AND event_type = 'ai-explanation' AND details->>'fingerprint' = ${fingerprint} LIMIT 1`;
  if (found[0]) return { id: String(found[0].id), timestamp: found[0].recorded_at, severity: found[0].severity, type: found[0].event_type, message: found[0].message, details: found[0].details };
  return addSafetyLog(deviceId, 'info', 'ai-explanation', 'Explicação analítica gerada', details);
}

function machineFromRow(row) {
  return {
    deviceId: row.device_id,
    customerId: row.customer_id || null,
    name: row.name || row.device_id,
    type: row.machine_type || 'Máquina agrícola',
    model: row.model || '',
    farmName: row.farm_name || '',
    currentOperator: row.current_operator || '',
    notes: row.notes || '',
    active: row.active !== false,
    latest: row.payload || null,
    lastSeenAt: row.recorded_at || row.payload?.timestamp || null,
  };
}

async function listMachines(customerId = null) {
  await ensureSchema();
  if (!hasDatabase()) {
    // Sem banco, a frota nascia vazia até chegar a primeira telemetria, e o perfil
    // farmer levava 403 no próprio equipamento. O equipamento demo espelha o seed
    // que o banco recebe, para o modo local se comportar como produção.
    if (!memory.machines.size) {
      memory.machines.set('colheitadeira-01', {
        name: 'Colheitadeira 01', type: 'Colheitadeira', customerId: 'cust-farm-001',
        model: 'Demonstração', farmName: 'Fazenda Santa Helena', active: true,
      });
    }
    const ids = new Set([...memory.machines.keys(), ...memory.telemetry.map((row) => row.deviceId)]);
    const machines = [...ids].map((deviceId) => {
      const metadata = memory.machines.get(deviceId) || {};
      const telemetry = memory.telemetry.filter((row) => row.deviceId === deviceId).at(-1);
      return {
        deviceId, name: metadata.name || deviceId, type: metadata.type || 'Máquina agrícola',
        customerId: metadata.customerId || 'cust-farm-001',
        model: metadata.model || '', farmName: metadata.farmName || '',
        currentOperator: metadata.currentOperator || '', notes: metadata.notes || '',
        active: metadata.active !== false, latest: telemetry?.payload || null,
        lastSeenAt: telemetry?.recordedAt || null,
      };
    });
    return customerId ? machines.filter((machine) => machine.customerId === customerId) : machines;
  }
  const rows = customerId ? await sql()`WITH latest AS (
      SELECT DISTINCT ON (device_id) device_id, payload, recorded_at
      FROM telemetry ORDER BY device_id, recorded_at DESC
    )
    SELECT COALESCE(m.device_id, latest.device_id) AS device_id,
      m.name, m.machine_type, m.model, m.farm_name, COALESCE(m.customer_id, 'cust-farm-001') AS customer_id, m.current_operator, m.notes,
      COALESCE(m.active, TRUE) AS active, latest.payload, latest.recorded_at
    FROM machines m FULL OUTER JOIN latest ON latest.device_id = m.device_id
    WHERE COALESCE(m.customer_id, 'cust-farm-001') = ${customerId}` : await sql()`WITH latest AS (
      SELECT DISTINCT ON (device_id) device_id, payload, recorded_at
      FROM telemetry ORDER BY device_id, recorded_at DESC
    )
    SELECT COALESCE(m.device_id, latest.device_id) AS device_id,
      m.name, m.machine_type, m.model, m.farm_name, COALESCE(m.customer_id, 'cust-farm-001') AS customer_id, m.current_operator, m.notes,
      COALESCE(m.active, TRUE) AS active, latest.payload, latest.recorded_at
    FROM machines m FULL OUTER JOIN latest ON latest.device_id = m.device_id`;
  return rows.map(machineFromRow);
}

// restrictToCustomer: sessão de produtor. Impede que o upsert transfira para a
// conta do produtor uma máquina que já pertence a outro cliente (IDOR).
function machineForbidden() {
  const error = new Error('Equipamento fora da conta autenticada');
  error.code = 'FORBIDDEN';
  return error;
}

async function saveMachine(deviceId, machine, customerId = null, { restrictToCustomer = false } = {}) {
  await ensureSchema();
  const normalized = {
    deviceId,
    customerId: customerId || machine.customerId || 'cust-farm-001',
    name: String(machine.name || deviceId).trim().slice(0, 100),
    type: String(machine.type || 'Máquina agrícola').trim().slice(0, 80),
    model: String(machine.model || '').trim().slice(0, 100),
    farmName: String(machine.farmName || '').trim().slice(0, 120),
    currentOperator: String(machine.currentOperator || '').trim().slice(0, 120),
    notes: String(machine.notes || '').trim().slice(0, 1000),
    active: machine.active !== false,
  };
  if (!normalized.deviceId || !normalized.name) throw Object.assign(new Error('Identificação e nome da máquina são obrigatórios'), { expose: true });
  if (!hasDatabase()) {
    seedMemoryDemo();
    const existing = memory.machines.get(deviceId);
    if (restrictToCustomer && existing && (existing.customerId || 'cust-farm-001') !== normalized.customerId) throw machineForbidden();
    memory.machines.set(deviceId, normalized); return normalized;
  }
  const rows = await sql()`INSERT INTO machines (device_id, name, machine_type, model, farm_name, customer_id, current_operator, notes, active, updated_at)
    VALUES (${deviceId}, ${normalized.name}, ${normalized.type}, ${normalized.model}, ${normalized.farmName}, ${normalized.customerId}, ${normalized.currentOperator}, ${normalized.notes}, ${normalized.active}, NOW())
    ON CONFLICT (device_id) DO UPDATE SET name=EXCLUDED.name, machine_type=EXCLUDED.machine_type,
      model=EXCLUDED.model, farm_name=EXCLUDED.farm_name, customer_id=EXCLUDED.customer_id, current_operator=EXCLUDED.current_operator,
      notes=EXCLUDED.notes, active=EXCLUDED.active, updated_at=NOW()
    WHERE ${!restrictToCustomer} OR machines.customer_id = EXCLUDED.customer_id
    RETURNING device_id, name, machine_type, model, farm_name, customer_id, current_operator, notes, active`;
  if (!rows.length) throw machineForbidden();
  return machineFromRow(rows[0]);
}

// recordedAt é o horário da leitura que originou o evento, não o do processamento:
// o gateway acumula telemetria quando fica sem rede, e sem isso um dia inteiro de
// eventos entraria com a hora do reenvio.
async function addSafetyLog(deviceId, severity, eventType, message, details = {}, recordedAt = null) {
  await ensureSchema();
  const at = recordedAt && !Number.isNaN(new Date(recordedAt).getTime())
    ? new Date(recordedAt).toISOString()
    : new Date().toISOString();
  const entry = { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, deviceId, timestamp: at, severity, type: eventType, message, details };
  if (!hasDatabase()) { memory.logs.push(entry); return entry; }
  const json = JSON.stringify(details);
  const rows = await sql()`INSERT INTO safety_logs (device_id, recorded_at, severity, event_type, message, details)
    VALUES (${deviceId}, ${at}, ${severity}, ${eventType}, ${message}, ${json}::jsonb)
    RETURNING id, recorded_at`;
  entry.id = String(rows[0].id); entry.timestamp = rows[0].recorded_at;
  return entry;
}

async function listSafetyLogs(deviceId, limit = 50) {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 500);
  if (!hasDatabase()) return memory.logs.filter((entry) => entry.deviceId === deviceId).slice(-safeLimit);
  const rows = await sql()`SELECT id, recorded_at, severity, event_type, message, details FROM safety_logs
    WHERE device_id = ${deviceId} ORDER BY recorded_at DESC LIMIT ${safeLimit}`;
  return rows.reverse().map((row) => ({ id: String(row.id), timestamp: row.recorded_at, severity: row.severity, type: row.event_type, message: row.message, details: row.details }));
}

async function listDangerZones(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return memory.zones.filter((zone) => zone.deviceId === deviceId && zone.enabled !== false);
  const rows = await sql()`SELECT id, name, category, geometry, warning_m, critical_m, source FROM danger_zones WHERE device_id = ${deviceId} AND enabled = TRUE`;
  return rows.map((row) => ({ id: row.id, name: row.name, category: row.category, coordinates: row.geometry.coordinates, closed: row.geometry.closed, warningMeters: row.warning_m, criticalMeters: row.critical_m, source: row.source }));
}

async function saveDangerZone(deviceId, zone) {
  await ensureSchema();
  const normalized = { ...zone, id: zone.id || `manual-${Date.now()}`, deviceId, enabled: true, source: zone.source || 'manual' };
  if (!hasDatabase()) { memory.zones.push(normalized); return normalized; }
  const geometry = JSON.stringify({ coordinates: normalized.coordinates, closed: normalized.closed !== false });
  await sql()`INSERT INTO danger_zones (id, device_id, name, category, geometry, warning_m, critical_m, source)
    VALUES (${normalized.id}, ${deviceId}, ${normalized.name}, ${normalized.category}, ${geometry}::jsonb, ${normalized.warningMeters}, ${normalized.criticalMeters}, ${normalized.source})
    ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, category=EXCLUDED.category, geometry=EXCLUDED.geometry,
      warning_m=EXCLUDED.warning_m, critical_m=EXCLUDED.critical_m, enabled=TRUE`;
  return normalized;
}

async function disableDangerZone(deviceId, zoneId) {
  await ensureSchema();
  if (!hasDatabase()) {
    const zone = memory.zones.find((item) => item.deviceId === deviceId && item.id === zoneId);
    if (zone) zone.enabled = false;
    return Boolean(zone);
  }
  const rows = await sql()`UPDATE danger_zones SET enabled = FALSE WHERE device_id = ${deviceId} AND id = ${zoneId} RETURNING id`;
  return rows.length > 0;
}

async function setCommand(deviceId, buzzerActive, reason) {
  await ensureSchema();
  const command = { buzzerActive: Boolean(buzzerActive), reason: reason || null, updatedAt: new Date().toISOString() };
  if (!hasDatabase()) { memory.commands.set(deviceId, command); return command; }
  const rows = await sql()`INSERT INTO device_commands (device_id, buzzer_active, reason, updated_at)
    VALUES (${deviceId}, ${command.buzzerActive}, ${command.reason}, NOW())
    ON CONFLICT (device_id) DO UPDATE SET buzzer_active=EXCLUDED.buzzer_active, reason=EXCLUDED.reason, updated_at=NOW()
    RETURNING buzzer_active, reason, updated_at`;
  return { buzzerActive: rows[0].buzzer_active, reason: rows[0].reason, updatedAt: rows[0].updated_at };
}

async function getCommand(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return memory.commands.get(deviceId) || { buzzerActive: false, reason: null, updatedAt: null };
  const rows = await sql()`SELECT buzzer_active, reason, updated_at FROM device_commands WHERE device_id = ${deviceId}`;
  return rows[0] ? { buzzerActive: rows[0].buzzer_active, reason: rows[0].reason, updatedAt: rows[0].updated_at } : { buzzerActive: false, reason: null, updatedAt: null };
}

async function saveLocation(deviceId, location) {
  await ensureSchema();
  if (!hasDatabase()) { memory.locations.set(deviceId, location); return location; }
  await sql()`INSERT INTO device_locations (device_id, latitude, longitude, accuracy_m, source, recorded_at)
    VALUES (${deviceId}, ${location.latitude}, ${location.longitude}, ${location.accuracyMeters}, ${location.source}, NOW())
    ON CONFLICT (device_id) DO UPDATE SET latitude=EXCLUDED.latitude, longitude=EXCLUDED.longitude,
      accuracy_m=EXCLUDED.accuracy_m, source=EXCLUDED.source, recorded_at=NOW()`;
  return location;
}

async function getLocation(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return memory.locations.get(deviceId) || null;
  const rows = await sql()`SELECT latitude, longitude, accuracy_m, source, recorded_at FROM device_locations WHERE device_id = ${deviceId}`;
  if (!rows[0]) return null;
  return { latitude: rows[0].latitude, longitude: rows[0].longitude, accuracyMeters: rows[0].accuracy_m, source: rows[0].source, timestamp: rows[0].recorded_at };
}

function seedMemoryDemo() {
  if (memory.demoSeeded) return;
  for (const machine of DEMO_MACHINES) {
    memory.machines.set(machine.deviceId, { deviceId: machine.deviceId, customerId: machine.customerId || 'cust-farm-001', name: machine.name, type: machine.type, model: machine.model, farmName: machine.farmName, currentOperator: machine.operator, notes: machine.notes, active: true });
    if (machine.telemetry) memory.telemetry.push({ deviceId: machine.deviceId, recordedAt: machine.telemetry.timestamp, payload: { ...structuredClone(machine.telemetry), deviceId: machine.deviceId, demoScenario: machine.scenario } });
  }
  memory.demoSeeded = true;
}

async function getUserByEmail(email) {
  await ensureSchema();
  const normalized = String(email || '').trim().toLowerCase();
  if (!hasDatabase()) {
    seedMemoryDemo();
    if (!memory.users.size && demoPassword()) {
      const { hashPassword } = require('./security');
      const DEMO_PASSWORD = demoPassword();
      memory.users.set('produtor@agrorisk.demo', { id: 'user-farmer-demo', email: 'produtor@agrorisk.demo', name: 'Rafael Almeida', role: 'farmer', customerId: 'cust-farm-001', passwordHash: hashPassword(DEMO_PASSWORD), active: true });
      memory.users.set('seguradora@agrorisk.demo', { id: 'user-seguradora-demo', email: 'seguradora@agrorisk.demo', name: 'Equipe Seguradora Agro', role: 'seguradora', customerId: null, passwordHash: hashPassword(DEMO_PASSWORD), active: true });
    }
    return memory.users.get(normalized) || null;
  }
  const rows = await sql()`SELECT id, email, name, role, customer_id, password_hash, active FROM app_users WHERE email = ${normalized} LIMIT 1`;
  if (!rows[0]) return null;
  return { id: rows[0].id, email: rows[0].email, name: rows[0].name, role: rows[0].role, customerId: rows[0].customer_id, passwordHash: rows[0].password_hash, active: rows[0].active };
}

async function canAccessDevice(user, deviceId) {
  if (!user || !deviceId) return false;
  if (user.role === 'seguradora') return true;
  if (!user.customerId) return false;
  const machines = await listMachines(user.customerId);
  return machines.some((machine) => machine.deviceId === deviceId);
}

async function listInsurancePortfolioRecords() {
  await ensureSchema();
  if (!hasDatabase()) return {
    customers: structuredClone(DEMO_CUSTOMERS), policies: structuredClone(DEMO_POLICIES),
    claims: structuredClone(DEMO_CLAIMS), risks: structuredClone(DEMO_RISKS),
  };
  const [customerRows, policyRows, claimRows, riskRows] = await Promise.all([
    sql()`SELECT id, name, owner_name, email, document_masked, city, state, hectares, status, account_manager FROM insurance_customers ORDER BY name`,
    sql()`SELECT id, customer_id, policy_number, coverage, insured_value, annual_premium, deductible, starts_at, ends_at, status FROM insurance_policies ORDER BY policy_number`,
    sql()`SELECT id, customer_id, device_id, claim_number, kind, occurred_at, estimated_loss, status, confidence, source, summary FROM insurance_claims ORDER BY occurred_at DESC`,
    sql()`SELECT customer_id, score, level, reason, evaluated_at FROM customer_risk_snapshots`,
  ]);
  return {
    customers: customerRows.map((row) => ({ id: row.id, name: row.name, ownerName: row.owner_name, email: row.email, document: row.document_masked, city: row.city, state: row.state, hectares: row.hectares, status: row.status, manager: row.account_manager })),
    policies: policyRows.map((row) => ({ id: row.id, customerId: row.customer_id, number: row.policy_number, coverage: row.coverage, insured: Number(row.insured_value), premium: Number(row.annual_premium), deductible: Number(row.deductible), starts: row.starts_at, ends: row.ends_at, status: row.status })),
    claims: claimRows.map((row) => ({ id: row.id, customerId: row.customer_id, deviceId: row.device_id, number: row.claim_number, kind: row.kind, occurredAt: row.occurred_at, loss: Number(row.estimated_loss), status: row.status, confidence: row.confidence, source: row.source, summary: row.summary })),
    risks: riskRows.map((row) => ({ customerId: row.customer_id, score: row.score, level: row.level, reason: row.reason, evaluatedAt: row.evaluated_at })),
  };
}

function eventFromRow(row) {
  if (!row) return null;
  return {
    id: String(row.id), deviceId: row.device_id, customerId: row.customer_id, eventAt: row.event_at,
    eventType: row.event_type, outcome: row.outcome, severity: row.severity,
    damageAmount: Number(row.damage_amount || 0), notes: row.notes || '', source: row.source,
    verificationStatus: row.verification_status, reportedBy: row.reported_by,
    verifiedBy: row.verified_by || null, verifiedAt: row.verified_at || null, createdAt: row.created_at,
  };
}

async function saveEventLabel(user, input) {
  await ensureSchema();
  const deviceId = String(input.deviceId || '').trim().slice(0, 80);
  if (!deviceId || !await canAccessDevice(user, deviceId)) throw new Error('Equipamento fora da conta autenticada');
  const machines = await listMachines();
  const machine = machines.find((item) => item.deviceId === deviceId);
  const customerId = user.role === 'farmer' ? user.customerId : machine?.customerId;
  if (!customerId) throw new Error('Não foi possível identificar o segurado deste equipamento');
  const allowedTypes = new Set(['collision', 'rollover', 'mechanical_failure', 'fire', 'geofence', 'sensor_failure', 'other']);
  const allowedOutcomes = new Set(['incident', 'near_miss', 'no_damage', 'false_alarm', 'maintenance']);
  const allowedSeverities = new Set(['low', 'medium', 'high']);
  const eventAt = new Date(input.eventAt || new Date());
  if (!Number.isFinite(eventAt.getTime())) throw new Error('Data do evento inválida');
  const event = {
    deviceId, customerId, eventAt: eventAt.toISOString(),
    eventType: allowedTypes.has(input.eventType) ? input.eventType : 'other',
    outcome: allowedOutcomes.has(input.outcome) ? input.outcome : 'near_miss',
    severity: allowedSeverities.has(input.severity) ? input.severity : 'medium',
    damageAmount: Math.max(0, Math.min(Number(input.damageAmount) || 0, 999999999)),
    notes: String(input.notes || '').trim().slice(0, 1500), source: machine?.latest?.demo === true ? 'demo' : 'human',
    verificationStatus: user.role === 'seguradora' ? 'verified' : 'pending', reportedBy: user.email,
  };
  if (!hasDatabase()) {
    const saved = { id: String(Date.now()), ...event, verifiedBy: user.role === 'seguradora' ? user.email : null, verifiedAt: user.role === 'seguradora' ? new Date().toISOString() : null, createdAt: new Date().toISOString() };
    memory.eventLabels.push(saved); return saved;
  }
  const rows = await sql()`INSERT INTO event_labels
    (device_id, customer_id, event_at, event_type, outcome, severity, damage_amount, notes, source, verification_status, reported_by, verified_by, verified_at)
    VALUES (${event.deviceId}, ${event.customerId}, ${event.eventAt}, ${event.eventType}, ${event.outcome}, ${event.severity}, ${event.damageAmount}, ${event.notes}, ${event.source}, ${event.verificationStatus}, ${event.reportedBy}, ${user.role === 'seguradora' ? user.email : null}, ${user.role === 'seguradora' ? new Date().toISOString() : null})
    RETURNING *`;
  return eventFromRow(rows[0]);
}

async function listEventLabels(user, limit = 100) {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
  if (!hasDatabase()) return memory.eventLabels.filter((event) => user.role === 'seguradora' || event.customerId === user.customerId).slice(-safeLimit).reverse();
  const rows = user.role === 'seguradora'
    ? await sql()`SELECT * FROM event_labels ORDER BY event_at DESC LIMIT ${safeLimit}`
    : await sql()`SELECT * FROM event_labels WHERE customer_id = ${user.customerId} ORDER BY event_at DESC LIMIT ${safeLimit}`;
  return rows.map(eventFromRow);
}

async function reviewEventLabel(user, id, decision, outcome = null) {
  await ensureSchema();
  if (user.role !== 'seguradora') throw new Error('Somente a seguradora pode validar rótulos');
  const status = decision === 'verified' ? 'verified' : decision === 'rejected' ? 'rejected' : null;
  if (!status) throw new Error('Decisão inválida');
  if (!hasDatabase()) {
    const event = memory.eventLabels.find((item) => item.id === String(id));
    if (!event) return null;
    event.verificationStatus = status; if (outcome) event.outcome = outcome;
    event.verifiedBy = user.email; event.verifiedAt = new Date().toISOString(); return event;
  }
  const rows = outcome
    ? await sql()`UPDATE event_labels SET verification_status=${status}, outcome=${outcome}, verified_by=${user.email}, verified_at=NOW() WHERE id=${id} RETURNING *`
    : await sql()`UPDATE event_labels SET verification_status=${status}, verified_by=${user.email}, verified_at=NOW() WHERE id=${id} RETURNING *`;
  return eventFromRow(rows[0]);
}

async function listVerifiedEventLabels() {
  await ensureSchema();
  if (!hasDatabase()) return memory.eventLabels.filter((event) => event.source === 'human' && event.verificationStatus === 'verified');
  const rows = await sql()`SELECT * FROM event_labels WHERE source='human' AND verification_status='verified' ORDER BY event_at ASC`;
  return rows.map(eventFromRow);
}

async function saveWeatherContext(context) {
  await ensureSchema();
  const key = `${context.deviceId}|${context.observedDate}|${context.source}`;
  if (!hasDatabase()) { memory.weather.set(key, structuredClone(context)); return context; }
  const payload = JSON.stringify(context.payload);
  await sql()`INSERT INTO weather_context (device_id, observed_date, latitude, longitude, source, payload, fetched_at)
    VALUES (${context.deviceId}, ${context.observedDate}, ${context.latitude}, ${context.longitude}, ${context.source}, ${payload}::jsonb, NOW())
    ON CONFLICT (device_id, observed_date, source) DO UPDATE SET latitude=EXCLUDED.latitude,
      longitude=EXCLUDED.longitude, payload=EXCLUDED.payload, fetched_at=NOW()`;
  return context;
}

async function listWeatherContexts() {
  await ensureSchema();
  if (!hasDatabase()) return [...memory.weather.values()];
  const rows = await sql()`SELECT device_id, observed_date, latitude, longitude, source, payload, fetched_at FROM weather_context ORDER BY observed_date ASC`;
  return rows.map((row) => ({ deviceId: row.device_id, observedDate: String(row.observed_date).slice(0, 10), latitude: row.latitude, longitude: row.longitude, source: row.source, payload: row.payload, fetchedAt: row.fetched_at }));
}

async function getLearningReadiness() {
  await ensureSchema();
  if (!hasDatabase()) {
    const verified = memory.eventLabels.filter((event) => event.source === 'human' && event.verificationStatus === 'verified');
    return {
      verifiedLabels: verified.length,
      positiveLabels: verified.filter((event) => ['incident', 'near_miss'].includes(event.outcome)).length,
      negativeLabels: verified.filter((event) => ['false_alarm', 'no_damage'].includes(event.outcome)).length,
      devices: new Set(verified.map((event) => event.deviceId)).size,
      pendingLabels: memory.eventLabels.filter((event) => event.verificationStatus === 'pending').length,
      weatherContexts: memory.weather.size,
      realTelemetryRows: memory.telemetry.filter((row) => row.payload?.demo !== true).length,
    };
  }
  const [labels, weather, telemetry] = await Promise.all([
    sql()`SELECT COUNT(*) FILTER (WHERE source='human' AND verification_status='verified')::int AS verified,
      COUNT(*) FILTER (WHERE source='human' AND verification_status='verified' AND outcome IN ('incident','near_miss'))::int AS positives,
      COUNT(*) FILTER (WHERE source='human' AND verification_status='verified' AND outcome IN ('false_alarm','no_damage'))::int AS negatives,
      COUNT(DISTINCT device_id) FILTER (WHERE source='human' AND verification_status='verified')::int AS devices,
      COUNT(*) FILTER (WHERE verification_status='pending')::int AS pending FROM event_labels`,
    sql()`SELECT COUNT(*)::int AS count FROM weather_context`,
    sql()`SELECT COUNT(*)::int AS count FROM telemetry WHERE COALESCE(payload->>'demo', 'false') <> 'true'`,
  ]);
  return { verifiedLabels: labels[0].verified, positiveLabels: labels[0].positives, negativeLabels: labels[0].negatives, devices: labels[0].devices, pendingLabels: labels[0].pending, weatherContexts: weather[0].count, realTelemetryRows: telemetry[0].count };
}

function pushSubscriptionFromRow(row) {
  return {
    endpoint: row.endpoint,
    deviceId: row.device_id,
    userId: row.user_id,
    p256dh: row.p256dh,
    auth: row.auth,
    userAgent: row.user_agent,
    createdAt: row.created_at,
    lastNotifiedAt: row.last_notified_at,
    lastSeverity: row.last_severity,
  };
}

async function savePushSubscription(deviceId, subscription, user = null) {
  await ensureSchema();
  const entry = {
    endpoint: subscription.endpoint,
    deviceId,
    userId: user?.sub || user?.id || null,
    p256dh: subscription.keys?.p256dh || subscription.p256dh,
    auth: subscription.keys?.auth || subscription.auth,
    userAgent: String(subscription.userAgent || '').slice(0, 200) || null,
    createdAt: new Date().toISOString(),
    lastNotifiedAt: null,
    lastSeverity: null,
  };
  if (!entry.endpoint || !entry.p256dh || !entry.auth) throw new Error('Inscrição de push incompleta');
  if (!hasDatabase()) {
    const existing = memory.pushSubscriptions.get(entry.endpoint);
    memory.pushSubscriptions.set(entry.endpoint, existing ? { ...existing, ...entry, createdAt: existing.createdAt } : entry);
    return entry;
  }
  await sql()`INSERT INTO push_subscriptions (endpoint, device_id, user_id, p256dh, auth, user_agent)
    VALUES (${entry.endpoint}, ${entry.deviceId}, ${entry.userId}, ${entry.p256dh}, ${entry.auth}, ${entry.userAgent})
    ON CONFLICT (endpoint) DO UPDATE SET device_id = EXCLUDED.device_id, user_id = EXCLUDED.user_id,
      p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, user_agent = EXCLUDED.user_agent`;
  return entry;
}

async function deletePushSubscription(endpoint) {
  await ensureSchema();
  if (!hasDatabase()) return memory.pushSubscriptions.delete(endpoint);
  const rows = await sql()`DELETE FROM push_subscriptions WHERE endpoint = ${endpoint} RETURNING endpoint`;
  return rows.length > 0;
}

async function listPushSubscriptions(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return [...memory.pushSubscriptions.values()].filter((item) => item.deviceId === deviceId);
  const rows = await sql()`SELECT * FROM push_subscriptions WHERE device_id = ${deviceId} ORDER BY created_at ASC`;
  return rows.map(pushSubscriptionFromRow);
}

async function markPushDelivered(endpoint, severity) {
  await ensureSchema();
  if (!hasDatabase()) {
    const entry = memory.pushSubscriptions.get(endpoint);
    if (entry) memory.pushSubscriptions.set(endpoint, { ...entry, lastNotifiedAt: new Date().toISOString(), lastSeverity: severity });
    return;
  }
  await sql()`UPDATE push_subscriptions SET last_notified_at = NOW(), last_severity = ${severity} WHERE endpoint = ${endpoint}`;
}

function telegramRecipientFromRow(row) {
  return {
    chatId: String(row.chat_id),
    deviceId: row.device_id,
    operatorName: row.operator_name,
    username: row.username,
    linkedBy: row.linked_by,
    createdAt: row.created_at,
    lastNotifiedAt: row.last_notified_at,
    lastSeverity: row.last_severity,
  };
}

async function saveTelegramRecipient(deviceId, chatId, profile = {}) {
  await ensureSchema();
  const entry = {
    chatId: String(chatId),
    deviceId,
    operatorName: String(profile.operatorName || '').slice(0, 120) || null,
    username: String(profile.username || '').slice(0, 80) || null,
    linkedBy: profile.linkedBy || null,
    createdAt: new Date().toISOString(),
    lastNotifiedAt: null,
    lastSeverity: null,
  };
  if (!hasDatabase()) {
    const existing = memory.telegramRecipients.get(entry.chatId);
    memory.telegramRecipients.set(entry.chatId, existing ? { ...existing, ...entry, createdAt: existing.createdAt } : entry);
    return entry;
  }
  await sql()`INSERT INTO telegram_recipients (chat_id, device_id, operator_name, username, linked_by)
    VALUES (${entry.chatId}, ${entry.deviceId}, ${entry.operatorName}, ${entry.username}, ${entry.linkedBy})
    ON CONFLICT (chat_id) DO UPDATE SET device_id = EXCLUDED.device_id, operator_name = EXCLUDED.operator_name,
      username = EXCLUDED.username, linked_by = EXCLUDED.linked_by`;
  return entry;
}

async function deleteTelegramRecipient(chatId) {
  await ensureSchema();
  if (!hasDatabase()) return memory.telegramRecipients.delete(String(chatId));
  const rows = await sql()`DELETE FROM telegram_recipients WHERE chat_id = ${String(chatId)} RETURNING chat_id`;
  return rows.length > 0;
}

async function listTelegramRecipients(deviceId) {
  await ensureSchema();
  if (!hasDatabase()) return [...memory.telegramRecipients.values()].filter((item) => item.deviceId === deviceId);
  const rows = await sql()`SELECT * FROM telegram_recipients WHERE device_id = ${deviceId} ORDER BY created_at ASC`;
  return rows.map(telegramRecipientFromRow);
}

async function markTelegramDelivered(chatId, severity) {
  await ensureSchema();
  if (!hasDatabase()) {
    const entry = memory.telegramRecipients.get(String(chatId));
    if (entry) memory.telegramRecipients.set(String(chatId), { ...entry, lastNotifiedAt: new Date().toISOString(), lastSeverity: severity });
    return;
  }
  await sql()`UPDATE telegram_recipients SET last_notified_at = NOW(), last_severity = ${severity} WHERE chat_id = ${String(chatId)}`;
}

async function createTelegramLinkCode(deviceId, { operatorName = null, createdBy = null, ttlMinutes = 15 } = {}) {
  await ensureSchema();
  const code = require('node:crypto').randomBytes(9).toString('base64url');
  const expiresAt = new Date(Date.now() + ttlMinutes * 60_000).toISOString();
  const entry = { code, deviceId, operatorName, createdBy, expiresAt, usedAt: null };
  if (!hasDatabase()) { memory.telegramCodes.set(code, entry); return entry; }
  await sql()`INSERT INTO telegram_link_codes (code, device_id, operator_name, created_by, expires_at)
    VALUES (${code}, ${deviceId}, ${operatorName}, ${createdBy}, ${expiresAt})`;
  return entry;
}

// Um código vale uma vinculação só e expira: um link vazado não vira acesso permanente ao alerta.
async function consumeTelegramLinkCode(code) {
  await ensureSchema();
  if (!hasDatabase()) {
    const entry = memory.telegramCodes.get(String(code));
    if (!entry || entry.usedAt || new Date(entry.expiresAt).getTime() <= Date.now()) return null;
    entry.usedAt = new Date().toISOString();
    return entry;
  }
  const rows = await sql()`UPDATE telegram_link_codes SET used_at = NOW()
    WHERE code = ${String(code)} AND used_at IS NULL AND expires_at > NOW()
    RETURNING code, device_id, operator_name, created_by, expires_at`;
  if (!rows[0]) return null;
  return { code: rows[0].code, deviceId: rows[0].device_id, operatorName: rows[0].operator_name, createdBy: rows[0].created_by, expiresAt: rows[0].expires_at, usedAt: new Date().toISOString() };
}

// Telemetria do período já acompanhada da fazenda e da região, que é o recorte
// pedido nos relatórios. O filtro por cliente é aplicado aqui e não na tela:
// nenhum recorte de interface deve ser a única coisa separando as contas.
async function listTelemetryForReport({ from, to, customerId = null, deviceId = null, limit = 50000 } = {}) {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(Number(limit) || 50000, 1), 200000);
  const start = from instanceof Date ? from : new Date(from);
  const end = to instanceof Date ? to : new Date(to);

  if (!hasDatabase()) {
    const machines = await listMachines(customerId);
    const byDevice = new Map(machines.map((machine) => [machine.deviceId, machine]));
    const customers = new Map(DEMO_CUSTOMERS.map((customer) => [customer.id, customer]));
    return memory.telemetry
      .filter((row) => {
        const at = new Date(row.recordedAt);
        if (at < start || at > end) return false;
        if (deviceId && row.deviceId !== deviceId) return false;
        return customerId ? byDevice.has(row.deviceId) : true;
      })
      .slice(-safeLimit)
      .map((row) => {
        const machine = byDevice.get(row.deviceId) || {};
        const customer = customers.get(machine.customerId || 'cust-farm-001') || {};
        return {
          deviceId: row.deviceId,
          recordedAt: row.recordedAt,
          payload: row.payload,
          machineName: machine.name || row.deviceId,
          farmName: machine.farmName || customer.name || null,
          customerName: customer.name || null,
          city: customer.city || null,
          state: customer.state || null,
        };
      });
  }

  const rows = await sql()`SELECT t.device_id, t.recorded_at, t.payload,
      m.name AS machine_name, m.farm_name, COALESCE(m.customer_id, 'cust-farm-001') AS customer_id,
      c.name AS customer_name, c.city, c.state
    FROM telemetry t
    LEFT JOIN machines m ON m.device_id = t.device_id
    LEFT JOIN insurance_customers c ON c.id = COALESCE(m.customer_id, 'cust-farm-001')
    WHERE t.recorded_at >= ${start.toISOString()} AND t.recorded_at <= ${end.toISOString()}
      AND (${customerId}::text IS NULL OR COALESCE(m.customer_id, 'cust-farm-001') = ${customerId})
      AND (${deviceId}::text IS NULL OR t.device_id = ${deviceId})
    ORDER BY t.recorded_at ASC
    LIMIT ${safeLimit}`;
  return rows.map((row) => ({
    deviceId: row.device_id,
    recordedAt: row.recorded_at instanceof Date ? row.recorded_at.toISOString() : row.recorded_at,
    payload: row.payload,
    machineName: row.machine_name || row.device_id,
    farmName: row.farm_name || row.customer_name || null,
    customerName: row.customer_name || null,
    city: row.city || null,
    state: row.state || null,
  }));
}

// Eventos da trilha de auditoria no mesmo recorte dos relatórios. Andam junto da
// telemetria, mas contam outra história: a telemetria diz como a máquina estava,
// o evento diz o que aconteceu.
async function listSafetyLogsForReport({ from, to, customerId = null, deviceId = null, limit = 20000 } = {}) {
  await ensureSchema();
  const safeLimit = Math.min(Math.max(Number(limit) || 20000, 1), 100000);
  const start = from instanceof Date ? from : new Date(from);
  const end = to instanceof Date ? to : new Date(to);

  if (!hasDatabase()) {
    const machines = await listMachines(customerId);
    const byDevice = new Map(machines.map((machine) => [machine.deviceId, machine]));
    const customers = new Map(DEMO_CUSTOMERS.map((customer) => [customer.id, customer]));
    return memory.logs
      .filter((entry) => {
        const at = new Date(entry.timestamp);
        if (at < start || at > end) return false;
        if (deviceId && entry.deviceId !== deviceId) return false;
        return customerId ? byDevice.has(entry.deviceId) : true;
      })
      .slice(-safeLimit)
      .map((entry) => {
        const machine = byDevice.get(entry.deviceId) || {};
        const customer = customers.get(machine.customerId || 'cust-farm-001') || {};
        return {
          deviceId: entry.deviceId,
          recordedAt: entry.timestamp,
          severity: entry.severity,
          type: entry.type,
          message: entry.message,
          machineName: machine.name || entry.deviceId,
          farmName: machine.farmName || customer.name || null,
          customerName: customer.name || null,
          city: customer.city || null,
          state: customer.state || null,
        };
      });
  }

  const rows = await sql()`SELECT l.device_id, l.recorded_at, l.severity, l.event_type, l.message,
      m.name AS machine_name, m.farm_name, c.name AS customer_name, c.city, c.state
    FROM safety_logs l
    LEFT JOIN machines m ON m.device_id = l.device_id
    LEFT JOIN insurance_customers c ON c.id = COALESCE(m.customer_id, 'cust-farm-001')
    WHERE l.recorded_at >= ${start.toISOString()} AND l.recorded_at <= ${end.toISOString()}
      AND (${customerId}::text IS NULL OR COALESCE(m.customer_id, 'cust-farm-001') = ${customerId})
      AND (${deviceId}::text IS NULL OR l.device_id = ${deviceId})
    ORDER BY l.recorded_at ASC
    LIMIT ${safeLimit}`;
  return rows.map((row) => ({
    deviceId: row.device_id,
    recordedAt: row.recorded_at instanceof Date ? row.recorded_at.toISOString() : row.recorded_at,
    severity: row.severity,
    type: row.event_type,
    message: row.message,
    machineName: row.machine_name || row.device_id,
    farmName: row.farm_name || row.customer_name || null,
    customerName: row.customer_name || null,
    city: row.city || null,
    state: row.state || null,
  }));
}

module.exports = {
  DEFAULT_CONFIG, hasDatabase, ensureSchema, getConfig, saveConfig, saveTelemetry, getLatestTelemetry,
  listTelemetry, listTelemetryDataset, addSafetyLog, listSafetyLogs, listDangerZones, saveDangerZone, disableDangerZone,
  setCommand, getCommand, saveLocation, getLocation, listMachines, saveMachine,
  saveModelVersion, getActiveModel, getLatestModel, addAnalysisAuditLog,
  getUserByEmail, canAccessDevice, listInsurancePortfolioRecords,
  saveEventLabel, listEventLabels, reviewEventLabel, listVerifiedEventLabels,
  saveWeatherContext, listWeatherContexts, getLearningReadiness,
  savePushSubscription, deletePushSubscription, listPushSubscriptions, markPushDelivered,
  saveTelegramRecipient, deleteTelegramRecipient, listTelegramRecipients, markTelegramDelivered,
  listTelemetryForReport, listSafetyLogsForReport,
  createTelegramLinkCode, consumeTelegramLinkCode,
};
