// Wraps async route handlers so rejected promises are forwarded to errorHandler
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
