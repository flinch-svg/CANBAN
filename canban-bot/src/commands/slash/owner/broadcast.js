const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('broadcast')
    .setDescription('Send a message to all guilds system channels')
    .addStringOption(o => o.setName('message').setDescription('Message to broadcast').setRequired(true)),
  ownerOnly: true,
  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    const msg = interaction.options.getString('message');
    let sent = 0;
    for (const [, guild] of client.guilds.cache) {
      if (guild.systemChannel) {
        await guild.systemChannel.send({ embeds: [embeds.info('📢 CANBAN Announcement', msg)] }).catch(() => {});
        sent++;
      }
    }
    await interaction.editReply({ embeds: [embeds.success('Broadcast Sent', `Message sent to **${sent}** guilds.`)] });
  },
};
