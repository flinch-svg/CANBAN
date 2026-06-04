const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild, db } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('log')
    .setDescription('Configure logging')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('channel').setDescription('Set log channel')
      .addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(false)))
    .addSubcommand(s => s.setName('event').setDescription('Toggle a specific log event')
      .addStringOption(o => o.setName('event').setDescription('Event name (e.g. member_join, ban)').setRequired(true))
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' })))
    .addSubcommand(s => s.setName('all').setDescription('Toggle all events')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' }))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'channel') {
      const ch = interaction.options.getChannel('channel');
      updateGuild(guildId, 'log_channel', ch?.id || null);
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Log Channel', ch ? `Log channel set to ${ch}` : 'Log channel removed.')] });
    }

    if (sub === 'event') {
      const g = db.prepare('SELECT log_events FROM guilds WHERE id = ?').get(guildId);
      const events = JSON.parse(g?.log_events || '{}');
      events[interaction.options.getString('event')] = interaction.options.getString('state') === 'on';
      updateGuild(guildId, 'log_events', JSON.stringify(events));
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Log Event', `Event \`${interaction.options.getString('event')}\` is now **${interaction.options.getString('state')}**.`)] });
    }

    if (sub === 'all') {
      const state = interaction.options.getString('state') === 'on';
      const events = {};
      ['member_join', 'member_leave', 'member_update', 'message_delete', 'message_edit', 'ban', 'unban', 'channel_create', 'channel_delete', 'role_create', 'role_delete', 'voice'].forEach(e => { events[e] = state; });
      updateGuild(guildId, 'log_events', JSON.stringify(events));
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Log Events', `All events turned **${interaction.options.getString('state')}**.`)] });
    }
  },
};
