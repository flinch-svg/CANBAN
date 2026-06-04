const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaveguild')
    .setDescription('Make the bot leave a guild')
    .addStringOption(o => o.setName('id').setDescription('Guild ID').setRequired(true)),
  ownerOnly: true,
  async execute(interaction, client) {
    const id = interaction.options.getString('id');
    const guild = client.guilds.cache.get(id);
    if (!guild) return interaction.reply({ embeds: [embeds.error('Not Found', `Not in guild \`${id}\`.`)], ephemeral: true });
    await guild.leave();
    await interaction.reply({ embeds: [embeds.success('Left Guild', `Left **${guild.name}**.`)], ephemeral: true });
  },
};
