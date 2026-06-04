const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { ensureGuild, db } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');
const { confirm } = require('../../../utils/confirmation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('settings')
    .setDescription('View or manage server settings')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('view').setDescription('View all settings'))
    .addSubcommand(s => s.setName('reset').setDescription('Reset all settings to default')),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const g = ensureGuild(interaction.guild.id);

    if (sub === 'view') {
      const embed = new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`⚙️ Settings — ${interaction.guild.name}`)
        .addFields(
          { name: '📌 Prefix', value: g.prefix || '!', inline: true },
          { name: '🌍 Language', value: g.language || 'en', inline: true },
          { name: '📢 Log Channel', value: g.log_channel ? `<#${g.log_channel}>` : 'Not set', inline: true },
          { name: '🛡️ Mod Role', value: g.mod_role ? `<@&${g.mod_role}>` : 'Not set', inline: true },
          { name: '⚙️ Admin Role', value: g.admin_role ? `<@&${g.admin_role}>` : 'Not set', inline: true },
          { name: '🔇 Mute Role', value: g.mute_role ? `<@&${g.mute_role}>` : 'Not set', inline: true },
          { name: '🚔 Jail Role', value: g.jail_role ? `<@&${g.jail_role}>` : 'Not set', inline: true },
          { name: '👋 Welcome Channel', value: g.welcome_channel ? `<#${g.welcome_channel}>` : 'Not set', inline: true },
          { name: '👋 Welcome DM', value: g.welcome_dm ? 'Enabled' : 'Disabled', inline: true },
          { name: '🤖 AutoMod', value: g.automod_enabled ? 'Enabled' : 'Disabled', inline: true },
          { name: '🚨 Anti-Raid', value: g.antiraid_level || 'off', inline: true },
          { name: '🛡️ Anti-Nuke', value: g.antinuke_enabled ? 'Enabled' : 'Disabled', inline: true },
          { name: '🔍 Scam Filter', value: g.scamfilter_enabled ? 'Enabled' : 'Disabled', inline: true },
          { name: '🐟 Phishing Filter', value: g.phishing_enabled ? 'Enabled' : 'Disabled', inline: true },
          { name: '✅ Verification', value: g.verification_level || 'none', inline: true },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }

    if (sub === 'reset') {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
        return interaction.reply({ embeds: [embeds.error('Permission Denied', 'You need Administrator to reset settings.')], ephemeral: true });
      }
      const confirmed = await confirm(interaction, 'Are you sure you want to reset ALL server settings to defaults?');
      if (!confirmed) return;
      db.prepare('DELETE FROM guilds WHERE id = ?').run(interaction.guild.id);
      ensureGuild(interaction.guild.id);
      invalidateGuild(interaction.guild.id);
      return interaction.editReply({ embeds: [embeds.success('Settings Reset', 'All settings have been reset to defaults.')] });
    }
  },
};
