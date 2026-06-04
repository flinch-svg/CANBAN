const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('shutdown').setDescription('Shut down the bot (owner only)'),
  ownerOnly: true,
  async execute(interaction) {
    await interaction.reply({ embeds: [embeds.success('Shutting Down', 'CANBAN is going offline...')], ephemeral: true });
    setTimeout(() => process.exit(0), 2000);
  },
};
