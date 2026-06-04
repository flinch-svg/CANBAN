const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configure welcome messages')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('channel').setDescription('Set welcome channel')
      .addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('message').setDescription('Set welcome message ({user} {server} {membercount} {mention} placeholders)')
      .addStringOption(o => o.setName('message').setDescription('Message text').setRequired(true)))
    .addSubcommand(s => s.setName('dm').setDescription('Toggle DM welcome')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' })))
    .addSubcommand(s => s.setName('dmmessage').setDescription('Set DM welcome message')
      .addStringOption(o => o.setName('message').setDescription('DM message').setRequired(true)))
    .addSubcommand(s => s.setName('role').setDescription('Set auto-role for new members')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('botrole').setDescription('Set auto-role for bots')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('color').setDescription('Set welcome card accent color')
      .addStringOption(o => o.setName('hex').setDescription('Hex color e.g. 5865F2').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    const actions = {
      channel: () => updateGuild(guildId, 'welcome_channel', interaction.options.getChannel('channel').id),
      message: () => updateGuild(guildId, 'welcome_message', interaction.options.getString('message')),
      dm: () => updateGuild(guildId, 'welcome_dm', interaction.options.getString('state') === 'on' ? 1 : 0),
      dmmessage: () => updateGuild(guildId, 'welcome_dm_message', interaction.options.getString('message')),
      role: () => updateGuild(guildId, 'welcome_role', interaction.options.getRole('role').id),
      botrole: () => updateGuild(guildId, 'welcome_bot_role', interaction.options.getRole('role').id),
      color: () => updateGuild(guildId, 'welcome_color', interaction.options.getString('hex').replace('#', '')),
    };
    if (actions[sub]) actions[sub]();
    invalidateGuild(guildId);
    await interaction.reply({ embeds: [embeds.success('Welcome Updated', `Welcome \`${sub}\` setting has been saved.`)] });
  },
};
