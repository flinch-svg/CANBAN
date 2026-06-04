const economyService = require('../../../services/EconomyService');
const { EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  name: 'balance',
  description: 'Check your balance',
  aliases: ['bal', 'money', 'wallet'],
  usage: 'balance [@user]',
  async execute(message, args) {
    const target = message.mentions.users.first() || message.author;
    const user = economyService.getUser(target.id);
    message.reply({
      embeds: [new EmbedBuilder().setColor(config.colors.info).setTitle(`💰 ${target.username}`)
        .addFields({ name: 'Wallet', value: `🪙 ${user.balance.toLocaleString()}`, inline: true }, { name: 'Bank', value: `🪙 ${user.bank.toLocaleString()}`, inline: true })]
    });
  },
};
