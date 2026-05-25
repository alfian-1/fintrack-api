const { errorResponse } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
  try {
    // Clean up empty string values in query parameters by rebuilding req.query
    if (req.query) {
      const cleanedQuery = {};
      Object.keys(req.query).forEach((key) => {
        if (req.query[key] !== '') {
          cleanedQuery[key] = req.query[key];
        }
      });
      Object.defineProperty(req, 'query', {
        value: cleanedQuery,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    }

    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    // Assign parsed and transformed values back to request
    if (parsed.body !== undefined) req.body = parsed.body;
    if (parsed.query !== undefined) req.query = parsed.query;
    if (parsed.params !== undefined) req.params = parsed.params;

    next();
  } catch (error) {
    const issues = error.errors || error.issues || [];
    const formattedErrors = issues.map((err) => ({
      field: err.path.join('.').replace(/^(body|query|params)\./, ''),
      message: err.message,
    }));
    return errorResponse(res, 'Validation Error', 400, formattedErrors);
  }
};

module.exports = validate;
