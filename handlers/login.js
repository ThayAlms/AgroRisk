const { authenticate, setSessionCookie, publicUser } = require('../lib/auth');
const { addSafetyLog } = require('../lib/db');
const { serverError, json, method } = require('../lib/http');
const loginRateLimit = require('../lib/login-rate-limit');

module.exports = async (request, response) => {
  if (!method(request, response, ['POST'])) return;
  try {
    const email = request.body?.email;
    const limit = loginRateLimit.state(request, email);
    if (!limit.allowed) {
      response.setHeader('Retry-After', String(limit.retryAfter));
      return json(response, 429, { error: 'Muitas tentativas. Aguarde antes de tentar novamente.' });
    }
    const user = await authenticate(email, request.body?.password);
    if (!user) {
      loginRateLimit.recordFailure(request, email);
      return json(response, 401, { error: 'E-mail ou senha inválidos' });
    }
    loginRateLimit.clear(request, email);
    setSessionCookie(request, response, user);
    await addSafetyLog('__auth__', 'info', 'user-login', 'Acesso autenticado', { userId: user.id, role: user.role });
    return json(response, 200, { user: publicUser(user), redirect: user.role === 'seguradora' ? '/seguradora.html' : '/frota.html' });
  } catch (error) {
    return serverError(response, error);
  }
};
