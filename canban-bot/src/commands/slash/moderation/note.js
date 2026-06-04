const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('note')
    .setDescription('Moderator notes for users')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addSubcommand(s => s.setName('add').setDescription('Add a note')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addStringOption(o => o.setName('note').setDescription('Note text').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('View notes for a user')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('delete').setDescription('Delete a note by ID')
      .addIntegerOption(o => o.setName('id').setDescription('Note ID').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'add') {
      const user = interaction.options.getUser('user');
      const note = interaction.options.getString('note');
      caseService.addNote(interaction.guild.id, user.id, interaction.user.id, note);
      return interaction.reply({ embeds: [embeds.success('Note Added', `Note added for ${user.tag}`)] });
    }
    if (sub === 'list') {
      const user = interaction.options.getUser('user');
      const notes = caseService.getNotes(interaction.guild.id, user.id);
      if (!notes.length) return interaction.reply({ embeds: [embeds.info('No Notes', `No notes for ${user.tag}`)] });
      const list = notes.map((n, i) => `**${i + 1}.** (ID: ${n.id}) ${n.note} — <@${n.moderator_id}> <t:${n.created_at}:R>`).join('\n\n');
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(config.colors.info).setTitle(`📝 Notes for ${user.tag}`).setDescription(list.slice(0, 2048))]
      });
    }
    if (sub === 'delete') {
      const id = interaction.options.getInteger('id');
      caseService.deleteNote(id);
      return interaction.reply({ embeds: [embeds.success('Note Deleted', `Note \`${id}\` deleted.`)] });
    }
  },
};
