const { SlashCommandBuilder } = require('discord.js');
const { PermissionFlagsBits } = require('discord.js');
const snipeService = require('../../../services/SnipeService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('clearsnipe').setDescription('Clear the snipe cache for this channel'),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageMessages],
  async execute(interaction) {
    snipeService.clear(interaction.channel.id);
    await interaction.reply({ embeds: [embeds.success('Cleared', 'Snipe cache cleared for this channel.')] });
  },
};
