const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roleinfo')
    .setDescription('Get information about a role')
    .addRoleOption(o => o.setName('role').setDescription('The role').setRequired(true)),
  guildOnly: true,
  async execute(interaction) {
    const role = interaction.options.getRole('role');
    const members = interaction.guild.members.cache.filter(m => m.roles.cache.has(role.id)).size;
    const perms = role.permissions.toArray().slice(0, 10).join(', ') || 'None';

    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(role.color || config.colors.info)
        .setTitle(`🎭 ${role.name}`)
        .addFields(
          { name: '🆔 ID', value: role.id, inline: true },
          { name: '🎨 Color', value: role.hexColor, inline: true },
          { name: '📅 Created', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:F>`, inline: true },
          { name: '📌 Position', value: `${role.position}`, inline: true },
          { name: '📣 Mentionable', value: role.mentionable ? 'Yes' : 'No', inline: true },
          { name: '📌 Hoisted', value: role.hoist ? 'Yes' : 'No', inline: true },
          { name: '👥 Members', value: `${members}`, inline: true },
          { name: '🔑 Permissions', value: perms.slice(0, 1024) },
        )]
    });
  },
};
