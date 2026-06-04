const { SlashCommandBuilder } = require('discord.js');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('invite').setDescription('Get the bot invite link'),
  async execute(interaction) {
    await interaction.reply({
      embeds: [embeds.info('🔗 Invite CANBAN', `[Click here to invite CANBAN](${config.invite})\n\n[Vote for us on Top.gg](${config.vote})\n[Join Support Server](${config.support})`)],
    });
  },
};
