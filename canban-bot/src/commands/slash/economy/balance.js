const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Check your wallet and bank balance')
    .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(false)),
  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const user = economyService.getUser(target.id);
    const total = user.balance + user.bank;
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`💰 ${target.username}'s Balance`)
        .setThumbnail(target.displayAvatarURL())
        .addFields(
          { name: '👛 Wallet', value: `🪙 ${user.balance.toLocaleString()}`, inline: true },
          { name: '🏦 Bank', value: `🪙 ${user.bank.toLocaleString()}`, inline: true },
          { name: '💎 Total', value: `🪙 ${total.toLocaleString()}`, inline: true },
        )]
    });
  },
};
