const fs = require('fs');
const path = require('path');

const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const logFile = path.join(logsDir, 'error.log');

function timestamp() {
  return new Date().toISOString();
}

function write(level, message, extra = '') {
  const line = `[${timestamp()}] [${level}] ${message}${extra ? ' | ' + extra : ''}\n`;
  fs.appendFileSync(logFile, line, 'utf8');
}

module.exports = {
  info(message, extra) {
    console.log(`\x1b[36m[INFO]\x1b[0m ${message}`, extra || '');
  },
  warn(message, extra) {
    console.warn(`\x1b[33m[WARN]\x1b[0m ${message}`, extra || '');
    write('WARN', message, extra);
  },
  error(message, err) {
    const stack = err instanceof Error ? err.stack : String(err || '');
    console.error(`\x1b[31m[ERROR]\x1b[0m ${message}`, stack);
    write('ERROR', message, stack);
  },
  debug(message, extra) {
    if (process.env.DEBUG) console.log(`\x1b[90m[DEBUG]\x1b[0m ${message}`, extra || '');
  },
  command(user, cmd, guild) {
    console.log(`\x1b[32m[CMD]\x1b[0m ${user} used ${cmd} in ${guild || 'DM'}`);
  },
};
