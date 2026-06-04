const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const { ensureGuild, db } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unjail')
    .setDescription('Unjail a member (restore roles)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to unjail').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ModerateMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
    const settings = ensureGuild(interaction.guild.id);

    // Find pending unjail temp action
    const tempAction = db.prepare("SELECT * FROM temp_actions WHERE guild_id = ? AND user_id = ? AND action = 'unjail' AND executed = 0").get(interaction.guild.id, target.id);
    const savedRoles = tempAction?.roles ? JSON.parse(tempAction.roles) : [];
    if (tempAction) db.prepare('UPDATE temp_actions SET executed = 1 WHERE id = ?').run(tempAction.id);

    if (settings?.jail_role) await target.roles.remove(settings.jail_role).catch(() => {});
    for (const rId of savedRoles) await target.roles.add(rId).catch(() => {});

    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'unjail', 'Manual unjail');
    await interaction.reply({ embeds: [embeds.mod('unjail', target.user, interaction.user, 'Manual unjail', caseNum)] });
  },
};
