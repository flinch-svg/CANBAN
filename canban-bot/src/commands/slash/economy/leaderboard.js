const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View leaderboards')
    .addStringOption(o => o.setName('type').setDescription('Leaderboard type').setRequired(true).addChoices(
      { name: '💰 Money', value: 'money' }, { name: '🏦 Bank', value: 'bank' }, { name: '⭐ Reputation', value: 'rep' }
    )),
  async execute(interaction) {
    await interaction.deferReply();
    const type = interaction.options.getString('type');
    const data = type === 'rep' ? economyService.getRepLeaderboard() : economyService.getLeaderboard(type === 'bank' ? 'bank' : 'balance');
    if (!data.length) return interaction.editReply({ content: 'No data available.' });

    const labels = { money: '💰 Richest Users', bank: '🏦 Highest Bank', rep: '⭐ Top Reputation' };
    const rows = await Promise.all(data.map(async (row, i) => {
      const user = await interaction.client.users.fetch(row.id).catch(() => null);
      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
      return `${medal} **${user?.tag || row.id}** — 🪙 ${row.amount.toLocaleString()}`;
    }));

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(labels[type])
        .setDescription(rows.join('\n'))
        .setTimestamp()]
    });
  },
};
