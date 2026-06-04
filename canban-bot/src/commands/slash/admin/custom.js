const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ensureGuild, updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('custom')
    .setDescription('Manage custom commands')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('add').setDescription('Add a custom command')
      .addStringOption(o => o.setName('trigger').setDescription('Trigger word').setRequired(true))
      .addStringOption(o => o.setName('response').setDescription('Response text').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a custom command')
      .addStringOption(o => o.setName('trigger').setDescription('Trigger to remove').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List all custom commands'))
    .addSubcommand(s => s.setName('edit').setDescription('Edit a custom command')
      .addStringOption(o => o.setName('trigger').setDescription('Trigger to edit').setRequired(true))
      .addStringOption(o => o.setName('response').setDescription('New response').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    const g = ensureGuild(guildId);
    const customs = JSON.parse(g.custom_commands || '{}');

    if (sub === 'add' || sub === 'edit') {
      const trigger = interaction.options.getString('trigger').toLowerCase();
      const response = interaction.options.getString('response');
      if (Object.keys(customs).length >= 50 && sub === 'add') return interaction.reply({ embeds: [embeds.error('Limit', 'Max 50 custom commands.')], ephemeral: true });
      customs[trigger] = response;
      updateGuild(guildId, 'custom_commands', JSON.stringify(customs));
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Custom Command ' + (sub === 'add' ? 'Added' : 'Updated'), `Trigger: \`${trigger}\``)] });
    }

    if (sub === 'remove') {
      const trigger = interaction.options.getString('trigger').toLowerCase();
      if (!customs[trigger]) return interaction.reply({ embeds: [embeds.error('Not Found', `No custom command for \`${trigger}\`.`)], ephemeral: true });
      delete customs[trigger];
      updateGuild(guildId, 'custom_commands', JSON.stringify(customs));
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Removed', `Custom command \`${trigger}\` removed.`)] });
    }

    if (sub === 'list') {
      const list = Object.keys(customs);
      if (!list.length) return interaction.reply({ embeds: [embeds.info('No Custom Commands', 'No custom commands set.')] });
      return interaction.reply({ embeds: [embeds.info('Custom Commands', list.map(t => `\`${t}\``).join(', '))] });
    }
  },
};
