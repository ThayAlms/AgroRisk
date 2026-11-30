const { listSafetyLogs } = require('../lib/db');
const { serverError, json, method, deviceId } = require('../lib/http');

module.exports = async (request, response) => {
  if (!method(request, response, ['GET'])) return;
  try { json(response, 200, await listSafetyLogs(deviceId(request), request.query?.limit)); }
  catch (error) { serverError(response, error); }
};
