const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'roleCreate',
  async execute(role) {
    const audit = await role.guild.fetchAuditLogs({ type: 30, limit: 1 }).catch(() => null);
    const executor = audit?.entries.first()?.executor;
    await loggingService.logRole(role.guild, 'create', role, executor);
  },
};
