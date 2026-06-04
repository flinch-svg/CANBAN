const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Manage member roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s.setName('add').setDescription('Add a role to a member')
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a role from a member')
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('all').setDescription('Give a role to all members')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('bots').setDescription('Give a role to all bots')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('create').setDescription('Create a role')
      .addStringOption(o => o.setName('name').setDescription('Role name').setRequired(true))
      .addStringOption(o => o.setName('color').setDescription('Hex color').setRequired(false)))
    .addSubcommand(s => s.setName('delete').setDescription('Delete a role')
      .addRoleOption(o => o.setName('role').setDescription('Role to delete').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageRoles],
  cooldown: 'mod',
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'add') {
      const member = interaction.options.getMember('user');
      const role = interaction.options.getRole('role');
      await member.roles.add(role);
      return interaction.reply({ embeds: [embeds.success('Role Added', `Added ${role} to ${member.user.tag}`)] });
    }

    if (sub === 'remove') {
      const member = interaction.options.getMember('user');
      const role = interaction.options.getRole('role');
      await member.roles.remove(role);
      return interaction.reply({ embeds: [embeds.success('Role Removed', `Removed ${role} from ${member.user.tag}`)] });
    }

    if (sub === 'all' || sub === 'bots') {
      await interaction.deferReply();
      const role = interaction.options.getRole('role');
      const members = interaction.guild.members.cache.filter(m => sub === 'bots' ? m.user.bot : !m.user.bot);
      let count = 0;
      for (const [, m] of members) {
        await m.roles.add(role).catch(() => {});
        count++;
      }
      return interaction.editReply({ embeds: [embeds.success('Roles Assigned', `Added ${role} to **${count}** ${sub === 'bots' ? 'bots' : 'members'}.`)] });
    }

    if (sub === 'create') {
      const name = interaction.options.getString('name');
      const color = interaction.options.getString('color')?.replace('#', '') || null;
      const role = await interaction.guild.roles.create({ name, color: color ? `#${color}` : undefined });
      return interaction.reply({ embeds: [embeds.success('Role Created', `Created ${role}`)] });
    }

    if (sub === 'delete') {
      const role = interaction.options.getRole('role');
      await role.delete(`Deleted by ${interaction.user.tag}`);
      return interaction.reply({ embeds: [embeds.success('Role Deleted', `Deleted role **${role.name}**`)] });
    }
  },
};
