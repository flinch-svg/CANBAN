const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'channelUpdate',
  async execute(oldChannel, newChannel) {
    if (!newChannel.guild) return;
    if (oldChannel.name === newChannel.name && oldChannel.topic === newChannel.topic) return;
    const audit = await newChannel.guild.fetchAuditLogs({ type: 11, limit: 1 }).catch(() => null);
    const executor = audit?.entries.first()?.executor;
    await loggingService.logChannel(newChannel.guild, 'update', newChannel, executor);
  },
};
