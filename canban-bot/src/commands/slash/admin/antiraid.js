const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ensureGuild, updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('antiraid')
    .setDescription('Configure Anti-Raid settings')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('level').setDescription('Set anti-raid level')
      .addStringOption(o => o.setName('level').setDescription('Level').setRequired(true).addChoices(
        { name: 'Off', value: 'off' }, { name: 'Low', value: 'low' }, { name: 'Medium', value: 'medium' }, { name: 'High', value: 'high' }
      )))
    .addSubcommand(s => s.setName('settings').setDescription('View anti-raid settings'))
    .addSubcommand(s => s.setName('accountage').setDescription('Minimum account age to join')
      .addIntegerOption(o => o.setName('days').setDescription('Days').setRequired(true).setMinValue(0).setMaxValue(365)))
    .addSubcommand(s => s.setName('joinrate').setDescription('Set join rate threshold')
      .addIntegerOption(o => o.setName('count').setDescription('Number of joins').setRequired(true))
      .addIntegerOption(o => o.setName('seconds').setDescription('Time window').setRequired(true)))
    .addSubcommand(s => s.setName('action').setDescription('Action when raid detected')
      .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices(
        { name: 'Kick', value: 'kick' }, { name: 'Ban', value: 'ban' }, { name: 'Mute', value: 'mute' }, { name: 'Lock', value: 'lock' }
      ))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'settings') {
      const g = ensureGuild(guildId);
      return interaction.reply({
        embeds: [embeds.info('🚨 Anti-Raid Settings', null, [
          { name: 'Level', value: g.antiraid_level || 'off', inline: true },
          { name: 'Account Age', value: `${g.antiraid_account_age || 7} days`, inline: true },
          { name: 'Join Threshold', value: `${g.antiraid_join_count || 10} per ${g.antiraid_join_seconds || 60}s`, inline: true },
          { name: 'Action', value: g.antiraid_action || 'kick', inline: true },
        ])]
      });
    }

    if (sub === 'level') updateGuild(guildId, 'antiraid_level', interaction.options.getString('level'));
    else if (sub === 'accountage') updateGuild(guildId, 'antiraid_account_age', interaction.options.getInteger('days'));
    else if (sub === 'joinrate') {
      updateGuild(guildId, 'antiraid_join_count', interaction.options.getInteger('count'));
      updateGuild(guildId, 'antiraid_join_seconds', interaction.options.getInteger('seconds'));
    } else if (sub === 'action') updateGuild(guildId, 'antiraid_action', interaction.options.getString('action'));

    invalidateGuild(guildId);
    await interaction.reply({ embeds: [embeds.success('Anti-Raid Updated', `Setting \`${sub}\` has been updated.`)] });
  },
};
