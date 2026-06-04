const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'roleUpdate',
  async execute(oldRole, newRole) {
    if (oldRole.name === newRole.name && oldRole.color === newRole.color) return;
    const audit = await newRole.guild.fetchAuditLogs({ type: 31, limit: 1 }).catch(() => null);
    const executor = audit?.entries.first()?.executor;
    await loggingService.logRole(newRole.guild, 'update', newRole, executor);
  },
};
