const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban) {
    const audit = await ban.guild.fetchAuditLogs({ type: 22, limit: 1 }).catch(() => null);
    const entry = audit?.entries.first();
    const executor = entry?.executor;
    const reason = entry?.reason;
    await loggingService.logBan(ban.guild, ban.user, executor, reason);
  },
};
