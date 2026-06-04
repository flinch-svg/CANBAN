const loggingService = require('../../services/LoggingService');
const antiNukeService = require('../../services/AntiNukeService');

module.exports = {
  name: 'roleDelete',
  async execute(role) {
    const audit = await role.guild.fetchAuditLogs({ type: 32, limit: 1 }).catch(() => null);
    const entry = audit?.entries.first();
    if (entry) antiNukeService.track(role.guild.id, entry.executor.id, 'roleDelete', { roleId: role.id });
    await loggingService.logRole(role.guild, 'delete', role, entry?.executor);
  },
};
