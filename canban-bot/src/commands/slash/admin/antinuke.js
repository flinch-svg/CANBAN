const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild, db } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('antinuke')
    .setDescription('Configure Anti-Nuke protection')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('toggle').setDescription('Enable/disable Anti-Nuke')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' })))
    .addSubcommand(s => s.setName('whitelist').setDescription('Whitelist a trusted admin')
      .addUserOption(o => o.setName('user').setDescription('Admin to whitelist').setRequired(true)))
    .addSubcommand(s => s.setName('log').setDescription('Set Anti-Nuke log channel')
      .addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(false))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.Administrator],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'toggle') {
      const state = interaction.options.getString('state') === 'on' ? 1 : 0;
      updateGuild(guildId, 'antinuke_enabled', state);
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Anti-Nuke', `Anti-Nuke has been **${state ? 'enabled' : 'disabled'}**.`)] });
    }

    if (sub === 'whitelist') {
      const user = interaction.options.getUser('user');
      const exists = db.prepare('SELECT 1 FROM antinuke_whitelist WHERE guild_id = ? AND user_id = ?').get(guildId, user.id);
      if (exists) {
        db.prepare('DELETE FROM antinuke_whitelist WHERE guild_id = ? AND user_id = ?').run(guildId, user.id);
        return interaction.reply({ embeds: [embeds.success('Removed', `${user.tag} removed from Anti-Nuke whitelist.`)] });
      }
      db.prepare('INSERT INTO antinuke_whitelist (guild_id, user_id) VALUES (?,?)').run(guildId, user.id);
      return interaction.reply({ embeds: [embeds.success('Whitelisted', `${user.tag} added to Anti-Nuke whitelist.`)] });
    }

    if (sub === 'log') {
      const ch = interaction.options.getChannel('channel');
      updateGuild(guildId, 'antinuke_log_channel', ch?.id || null);
      invalidateGuild(guildId);
      return interaction.reply({ embeds: [embeds.success('Log Channel', ch ? `Anti-Nuke logs will go to ${ch}` : 'Log channel removed.')] });
    }
  },
};
