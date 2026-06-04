const { SlashCommandBuilder, ActivityType } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Set bot status/activity')
    .addStringOption(o => o.setName('type').setDescription('Activity type').setRequired(true).addChoices(
      { name: 'Playing', value: 'playing' }, { name: 'Watching', value: 'watching' }, { name: 'Listening', value: 'listening' }, { name: 'Competing', value: 'competing' }
    ))
    .addStringOption(o => o.setName('text').setDescription('Status text').setRequired(true)),
  ownerOnly: true,
  async execute(interaction, client) {
    const type = interaction.options.getString('type');
    const text = interaction.options.getString('text');
    const typeMap = { playing: ActivityType.Playing, watching: ActivityType.Watching, listening: ActivityType.Listening, competing: ActivityType.Competing };
    client.user.setActivity(text, { type: typeMap[type] });
    await interaction.reply({ embeds: [embeds.success('Status Set', `Now ${type}: **${text}**`)], ephemeral: true });
  },
};
