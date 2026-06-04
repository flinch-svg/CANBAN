const snipeService = require('../../services/SnipeService');
const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'messageDelete',
  async execute(message) {
    if (!message.author || message.author.bot) return;

    // Cache for snipe
    snipeService.setDelete(message);

    // Ghost ping detection
    if (message.guild && message.mentions.users.size > 0) {
      const { ensureGuild } = require('../../database');
      const settings = ensureGuild(message.guild.id);
      if (settings?.automod_ghostping) {
        const mentioned = [...message.mentions.users.values()].filter(u => !u.bot && u.id !== message.author.id);
        if (mentioned.length > 0) {
          message.channel.send({
            content: `👻 **Ghost ping detected!** ${message.author.tag} pinged ${mentioned.map(u => u.tag).join(', ')} and deleted the message.`,
          }).catch(() => {});
        }
      }
    }

    // Log
    if (message.guild && message.content) {
      loggingService.logMessage(message.guild, 'delete', {
        description: `Message deleted in ${message.channel}`,
        fields: [
          { name: 'Author', value: `${message.author.tag} (${message.author.id})`, inline: true },
          { name: 'Channel', value: `${message.channel}`, inline: true },
          { name: 'Content', value: message.content.slice(0, 1024) || '(empty)' },
        ],
      }).catch(() => {});
    }
  },
};
