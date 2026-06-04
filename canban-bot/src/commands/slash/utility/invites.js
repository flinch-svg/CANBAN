const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const inviteService = require('../../../services/InviteService');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('invites')
    .setDescription('Check invite tracking')
    .addSubcommand(s => s.setName('user').setDescription('Check invites for a user')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(false)))
    .addSubcommand(s => s.setName('leaderboard').setDescription('View invite leaderboard')),
  guildOnly: true,
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'user') {
      const target = interaction.options.getUser('user') || interaction.user;
      const result = inviteService.getInvites(interaction.guild.id, target.id);
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(config.colors.info).setTitle(`📨 Invites for ${target.tag}`).setDescription(`Total invites: **${result?.count || 0}**`)]
      });
    }
    if (sub === 'leaderboard') {
      await interaction.deferReply();
      const data = inviteService.getLeaderboard(interaction.guild.id);
      if (!data.length) return interaction.editReply({ content: 'No invite data yet.' });
      const rows = await Promise.all(data.map(async (r, i) => {
        const user = await interaction.client.users.fetch(r.inviter_id).catch(() => null);
        return `**${i + 1}.** ${user?.tag || r.inviter_id} — **${r.count}** invites`;
      }));
      return interaction.editReply({
        embeds: [new EmbedBuilder().setColor(config.colors.info).setTitle('📨 Invite Leaderboard').setDescription(rows.join('\n'))]
      });
    }
  },
};
