const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'guildBanRemove',
  async execute(ban) {
    const audit = await ban.guild.fetchAuditLogs({ type: 23, limit: 1 }).catch(() => null);
    const entry = audit?.entries.first();
    await loggingService.logUnban(ban.guild, ban.user, entry?.executor);
  },
};
