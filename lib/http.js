function json(response, status, body) {
  response.status(status).setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.json(body);
}

// Erro interno: registra o detalhe no log do servidor e devolve mensagem genérica,
// sem expor mensagens do banco, caminhos ou dados de infraestrutura ao cliente.
function serverError(response, error, status = 500, message = 'Erro interno. Tente novamente em instantes.') {
  console.error('[agrorisk]', error);
  json(response, status, { error: message });
}

function method(request, response, allowed) {
  if (allowed.includes(request.method)) return true;
  response.setHeader('Allow', allowed.join(', '));
  json(response, 405, { error: 'Método não permitido' });
  return false;
}

function deviceId(request) {
  return String(request.query?.deviceId || request.body?.deviceId || 'colheitadeira-01').slice(0, 80);
}

const crypto = require('node:crypto');

// Sem DEVICE_API_KEY o comportamento é "fail closed": em produção (Vercel ou
// NODE_ENV=production) nenhuma telemetria/comando é aceito. O modo aberto só vale
// fora de produção (preview local, testes) ou com ALLOW_INSECURE_DEVICE=1 explícito.
function insecureDeviceModeAllowed() {
  if (process.env.ALLOW_INSECURE_DEVICE === '1') return true;
  return process.env.NODE_ENV !== 'production' && !process.env.VERCEL;
}

function authorizedDevice(request) {
  const expected = process.env.DEVICE_API_KEY;
  if (!expected) return insecureDeviceModeAllowed();
  const received = String(request.headers?.['x-device-key'] || '');
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  // Comparação em tempo constante para não vazar a chave por tempo de resposta.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function authorizedZoneEditor(request) {
  if (authorizedDevice(request)) return true;
  const origin = request.headers.origin;
  const host = request.headers['x-forwarded-host'] || request.headers.host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host && (!request.headers['sec-fetch-site'] || request.headers['sec-fetch-site'] === 'same-origin');
  } catch { return false; }
}

// Origem pública desta requisição. Usada nos links das notificações para que o
// endereço acompanhe o ambiente (produção, preview, túnel) sem depender de
// alguém lembrar de atualizar PUBLIC_APP_URL.
function requestOrigin(request) {
  const host = request.headers?.['x-forwarded-host'] || request.headers?.host;
  if (!host) return null;
  const protocol = request.headers?.['x-forwarded-proto'] || (/^localhost|^127\.0\.0\.1/.test(host) ? 'http' : 'https');
  try { return new URL(`${protocol}://${host}`).origin; } catch { return null; }
}

module.exports = { json, serverError, method, deviceId, authorizedDevice, authorizedZoneEditor, requestOrigin };
