const snipeService = require('../../../services/SnipeService');
const { EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  name: 'snipe',
  description: 'Snipe the last deleted message',
  guildOnly: true,
  async execute(message) {
    const snipe = snipeService.getDelete(message.channel.id);
    if (!snipe) return message.reply('Nothing to snipe!');
    message.reply({
      embeds: [new EmbedBuilder().setColor(config.colors.warning).setAuthor({ name: snipe.author.tag, iconURL: snipe.author.avatar }).setDescription(snipe.content || '(no text)').setFooter({ text: `Deleted ${new Date(snipe.timestamp).toLocaleString()}` })]
    });
  },
};
