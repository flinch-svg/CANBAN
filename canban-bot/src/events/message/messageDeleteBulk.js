const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'messageDeleteBulk',
  async execute(messages) {
    const first = messages.first();
    if (!first?.guild) return;

    loggingService.logMessage(first.guild, 'bulk', {
      description: `Bulk deletion in ${first.channel}`,
      fields: [
        { name: 'Count', value: `${messages.size} messages`, inline: true },
        { name: 'Channel', value: `${first.channel}`, inline: true },
      ],
    }).catch(() => {});
  },
};
