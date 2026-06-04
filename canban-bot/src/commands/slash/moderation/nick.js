const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Set a member nickname')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames)
    .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
    .addStringOption(o => o.setName('nickname').setDescription('New nickname (blank to remove)').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageNicknames],
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const nick = interaction.options.getString('nickname') || null;
    if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
    await target.setNickname(nick, `Set by ${interaction.user.tag}`);
    await interaction.reply({ embeds: [embeds.success('Nickname Set', `${target.user.tag}'s nickname is now: **${nick || '(reset)'}**`)] });
  },
};
