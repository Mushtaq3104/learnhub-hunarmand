// Prints ONE line for every API request, so you can watch what the app is doing:
//   10:42:07  POST /api/login  ->  200  (63ms)  [guest]
//   10:42:09  POST /api/enroll ->  201  (21ms)  [student: ali@test.com]
// (request bodies and tokens are never printed)
const COLORS = { ok: '\x1b[32m', warn: '\x1b[33m', bad: '\x1b[31m', dim: '\x1b[90m', reset: '\x1b[0m' };

const requestLogger = (req, res, next) => {
  const skip = process.env.LOG_REQUESTS === 'false';
  if (skip) return next();

  const start = Date.now();
  res.on('finish', () => {
    const status = res.statusCode;
    const color = status >= 500 ? COLORS.bad : status >= 400 ? COLORS.warn : COLORS.ok;
    const who = req.user ? `${req.user.role}: ${req.user.email}` : 'guest';
    const time = new Date().toLocaleTimeString();
    console.log(
      `${COLORS.dim}${time}${COLORS.reset}  ${req.method} ${req.originalUrl}  ->  ` +
        `${color}${status}${COLORS.reset}  (${Date.now() - start}ms)  ${COLORS.dim}[${who}]${COLORS.reset}`
    );
  });
  next();
};

module.exports = requestLogger;
