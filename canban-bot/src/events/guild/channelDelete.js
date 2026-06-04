const loggingService = require('../../services/LoggingService');
const antiNukeService = require('../../services/AntiNukeService');

module.exports = {
  name: 'channelDelete',
  async execute(channel) {
    if (!channel.guild) return;
    const audit = await channel.guild.fetchAuditLogs({ type: 12, limit: 1 }).catch(() => null);
    const entry = audit?.entries.first();
    if (entry) antiNukeService.track(channel.guild.id, entry.executor.id, 'channelDelete', { channelId: channel.id });
    await loggingService.logChannel(channel.guild, 'delete', channel, entry?.executor);
  },
};
