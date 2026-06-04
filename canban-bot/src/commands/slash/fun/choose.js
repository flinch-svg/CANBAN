const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('choose')
    .setDescription('Choose between multiple options')
    .addStringOption(o => o.setName('options').setDescription('Options separated by |').setRequired(true)),
  async execute(interaction) {
    const opts = interaction.options.getString('options').split('|').map(o => o.trim()).filter(Boolean);
    if (opts.length < 2) return interaction.reply({ embeds: [embeds.error('Too Few', 'Provide at least 2 options separated by `|`.')], ephemeral: true });
    const chosen = opts[Math.floor(Math.random() * opts.length)];
    await interaction.reply({ embeds: [embeds.info('🎲 I Choose...', `**${chosen}**\n\n*From: ${opts.join(', ')}*`)] });
  },
};
