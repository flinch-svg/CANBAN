const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const backupService = require('../../../services/BackupService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backup')
    .setDescription('Manage server backups')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('create').setDescription('Create a server backup')
      .addStringOption(o => o.setName('name').setDescription('Backup name').setRequired(false)))
    .addSubcommand(s => s.setName('list').setDescription('List all backups'))
    .addSubcommand(s => s.setName('load').setDescription('Load a backup')
      .addStringOption(o => o.setName('id').setDescription('Backup ID').setRequired(true)))
    .addSubcommand(s => s.setName('delete').setDescription('Delete a backup')
      .addStringOption(o => o.setName('id').setDescription('Backup ID').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.Administrator],
  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'create') {
      await interaction.deferReply();
      const name = interaction.options.getString('name');
      const id = await backupService.create(interaction.guild, name);
      return interaction.editReply({ embeds: [embeds.success('Backup Created', `Backup ID: \`${id}\``)] });
    }

    if (sub === 'list') {
      const list = backupService.list(interaction.guild.id);
      if (!list.length) return interaction.reply({ embeds: [embeds.info('No Backups', 'No backups found.')] });
      const text = list.map(b => `\`${b.id}\` — **${b.name || 'Unnamed'}** — <t:${b.created_at}:R>`).join('\n');
      return interaction.reply({ embeds: [embeds.info('Server Backups', text)] });
    }

    if (sub === 'load') {
      await interaction.deferReply();
      const id = interaction.options.getString('id');
      const ok = await backupService.load(client, interaction.guild.id, id);
      return interaction.editReply({ embeds: ok ? [embeds.success('Backup Loaded', 'Backup has been partially restored (roles recreated).')] : [embeds.error('Not Found', 'Backup not found.')] });
    }

    if (sub === 'delete') {
      const id = interaction.options.getString('id');
      backupService.delete(id, interaction.guild.id);
      return interaction.reply({ embeds: [embeds.success('Deleted', `Backup \`${id}\` deleted.`)] });
    }
  },
};
