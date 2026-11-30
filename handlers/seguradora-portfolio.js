const { buildSeguradoraPortfolio } = require('../lib/portfolio');
const { serverError, json, method } = require('../lib/http');

module.exports = async (request, response) => {
  if (!method(request, response, ['GET'])) return;
  try { return json(response, 200, await buildSeguradoraPortfolio()); }
  catch (error) { return serverError(response, error); }
};
