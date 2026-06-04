const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { db } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reactionrole')
    .setDescription('Manage reaction roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s.setName('add').setDescription('Add a reaction role')
      .addStringOption(o => o.setName('messageid').setDescription('Message ID').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))
      .addStringOption(o => o.setName('mode').setDescription('Mode').setRequired(false).addChoices(
        { name: 'Normal', value: 'normal' }, { name: 'Unique', value: 'unique' }, { name: 'Verify', value: 'verify' }, { name: 'Reverse', value: 'reverse' }
      )))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a reaction role')
      .addStringOption(o => o.setName('messageid').setDescription('Message ID').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List reaction roles for a message')
      .addStringOption(o => o.setName('messageid').setDescription('Message ID').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageRoles],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'add') {
      const msgId = interaction.options.getString('messageid');
      const emoji = interaction.options.getString('emoji');
      const role = interaction.options.getRole('role');
      const mode = interaction.options.getString('mode') || 'normal';
      const ch = interaction.channel;

      const msg = await ch.messages.fetch(msgId).catch(() => null);
      if (!msg) return interaction.reply({ embeds: [embeds.error('Not Found', 'Message not found in this channel.')], ephemeral: true });
      await msg.react(emoji).catch(() => {});

      db.prepare('INSERT INTO reaction_roles (guild_id, message_id, channel_id, emoji, role_id, mode) VALUES (?,?,?,?,?,?)')
        .run(guildId, msgId, ch.id, emoji, role.id, mode);
      return interaction.reply({ embeds: [embeds.success('Reaction Role Added', `${emoji} → ${role} (${mode} mode)`)] });
    }

    if (sub === 'remove') {
      const msgId = interaction.options.getString('messageid');
      const emoji = interaction.options.getString('emoji');
      db.prepare('DELETE FROM reaction_roles WHERE guild_id = ? AND message_id = ? AND emoji = ?').run(guildId, msgId, emoji);
      return interaction.reply({ embeds: [embeds.success('Removed', 'Reaction role removed.')] });
    }

    if (sub === 'list') {
      const msgId = interaction.options.getString('messageid');
      const rrs = db.prepare('SELECT * FROM reaction_roles WHERE guild_id = ? AND message_id = ?').all(guildId, msgId);
      if (!rrs.length) return interaction.reply({ embeds: [embeds.info('No Reaction Roles', 'No reaction roles found for that message.')] });
      const list = rrs.map(r => `${r.emoji} → <@&${r.role_id}> (${r.mode})`).join('\n');
      return interaction.reply({ embeds: [embeds.info('Reaction Roles', list)] });
    }
  },
};
