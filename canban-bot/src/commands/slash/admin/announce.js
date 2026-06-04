const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Send an announcement to a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Channel to announce in').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('Announcement message').setRequired(true))
    .addStringOption(o => o.setName('ping').setDescription('Ping @everyone?').setRequired(false).addChoices({ name: 'Yes', value: 'yes' }, { name: 'No', value: 'no' })),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    const message = interaction.options.getString('message');
    const ping = interaction.options.getString('ping') === 'yes';
    const content = ping ? '@everyone' : undefined;
    await channel.send({ content, embeds: [embeds.info('📢 Announcement', message).setAuthor({ name: interaction.guild.name, iconURL: interaction.guild.iconURL() })] });
    await interaction.reply({ embeds: [embeds.success('Announced', `Message sent to ${channel}`)], ephemeral: true });
  },
};
