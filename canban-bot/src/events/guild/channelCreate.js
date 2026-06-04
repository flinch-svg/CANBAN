const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'channelCreate',
  async execute(channel) {
    if (!channel.guild) return;
    const audit = await channel.guild.fetchAuditLogs({ type: 10, limit: 1 }).catch(() => null);
    const executor = audit?.entries.first()?.executor;
    await loggingService.logChannel(channel.guild, 'create', channel, executor);
  },
};
