const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get detailed information about a user')
    .addUserOption(o => o.setName('user').setDescription('The user to look up').setRequired(false)),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user') || interaction.user;
    const member = interaction.guild ? await interaction.guild.members.fetch(user.id).catch(() => null) : null;
    const fullUser = await client.users.fetch(user.id, { force: true });

    const badges = fullUser.flags?.toArray().map(f => {
      const map = {
        Staff: '👨‍💼 Discord Staff', Partner: '🤝 Partner', HypeSquad: '🏠 HypeSquad',
        BugHunterLevel1: '🐛 Bug Hunter 1', BugHunterLevel2: '🐛 Bug Hunter 2',
        HypeSquadOnlineHouse1: '🟠 Bravery', HypeSquadOnlineHouse2: '🟣 Brilliance', HypeSquadOnlineHouse3: '💛 Balance',
        PremiumEarlySupporter: '🌟 Early Supporter', ActiveDeveloper: '💻 Active Developer',
        VerifiedBotDeveloper: '✅ Verified Bot Developer',
      };
      return map[f] || f;
    }) || [];

    const e = new EmbedBuilder()
      .setColor(member?.displayHexColor || config.colors.info)
      .setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID', value: user.id, inline: true },
        { name: '🤖 Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: '📅 Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: true },
      );

    if (badges.length) e.addFields({ name: '🏅 Badges', value: badges.join(', ') });
    if (fullUser.banner) e.setImage(fullUser.bannerURL({ size: 1024 }));

    if (member) {
      const roles = member.roles.cache.filter(r => r.id !== interaction.guild.id).sort((a, b) => b.position - a.position).map(r => `${r}`).slice(0, 20);
      e.addFields(
        { name: '📅 Joined Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`, inline: true },
        { name: '🔝 Top Role', value: `${member.roles.highest}`, inline: true },
        { name: '🎭 Nickname', value: member.nickname || '(none)', inline: true },
        { name: `🎭 Roles (${roles.length})`, value: roles.join(', ') || '(none)' },
      );
    }

    await interaction.reply({ embeds: [e] });
  },
};
