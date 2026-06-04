const snipeService = require('../../services/SnipeService');
const loggingService = require('../../services/LoggingService');
const autoModService = require('../../services/AutoModService');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage) {
    if (!newMessage.author || newMessage.author.bot) return;
    if (oldMessage.content === newMessage.content) return;

    // Cache for editsnipe
    snipeService.setEdit(newMessage, oldMessage.content || '(cached content)');

    // Re-run automod on edited message
    if (newMessage.guild) {
      await autoModService.check(newMessage).catch(() => {});

      // Log edit
      loggingService.logMessage(newMessage.guild, 'edit', {
        description: `Message edited in ${newMessage.channel}`,
        fields: [
          { name: 'Author', value: `${newMessage.author.tag}`, inline: true },
          { name: 'Channel', value: `${newMessage.channel}`, inline: true },
          { name: 'Before', value: (oldMessage.content || '(no content)').slice(0, 512) },
          { name: 'After', value: newMessage.content.slice(0, 512) },
          { name: 'Jump', value: `[Click here](${newMessage.url})` },
        ],
      }).catch(() => {});
    }
  },
};
