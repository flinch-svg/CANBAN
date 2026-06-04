const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');
const { confirm } = require('../../../utils/confirmation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nuke')
    .setDescription('Clone and delete a channel (clearing all messages)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption(o => o.setName('channel').setDescription('Channel to nuke (defaults to current)').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageChannels],
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const confirmed = await confirm(interaction, `Are you sure you want to nuke ${channel}? **This cannot be undone.**`);
    if (!confirmed) return interaction.editReply({ embeds: [embeds.info('Cancelled', 'Nuke cancelled.')] });

    const newChannel = await channel.clone({ reason: `Nuked by ${interaction.user.tag}` });
    await newChannel.setPosition(channel.position);
    await channel.delete(`Nuked by ${interaction.user.tag}`);
    await newChannel.send({ embeds: [embeds.success('💥 Nuked', `This channel was nuked by ${interaction.user.tag}.`)] });
  },
};
