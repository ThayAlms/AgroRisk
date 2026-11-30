const { listMachines, saveMachine } = require('../lib/db');
const { json, serverError, method, authorizedZoneEditor } = require('../lib/http');

module.exports = async (request, response) => {
  if (request.method === 'GET') {
    try { return json(response, 200, await listMachines(request.user?.role === 'farmer' ? request.user.customerId : null)); }
    catch (error) { return serverError(response, error); }
  }
  if (!method(request, response, ['PUT'])) return;
  if (!authorizedZoneEditor(request)) return json(response, 401, { error: 'Edição não autorizada' });
  try {
    const deviceId = String(request.body?.deviceId || '').trim().slice(0, 80);
    if (!deviceId) return json(response, 400, { error: 'Identificação da máquina é obrigatória' });
    const isFarmer = request.user?.role === 'farmer';
    const customerId = isFarmer ? request.user.customerId : request.body?.customerId;
    json(response, 200, await saveMachine(deviceId, request.body, customerId, { restrictToCustomer: isFarmer }));
  } catch (error) {
    if (error.code === 'FORBIDDEN') return json(response, 403, { error: error.message });
    if (error.expose) return json(response, 400, { error: error.message });
    serverError(response, error);
  }
};
