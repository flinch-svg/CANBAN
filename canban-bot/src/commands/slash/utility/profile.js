const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { ensureUser } = require('../../../database');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View a user profile')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(false)),
  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const user = ensureUser(target.id);
    const total = user.balance + user.bank;
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(user.profile_color ? parseInt(user.profile_color, 16) : config.colors.info)
        .setTitle(`👤 ${target.tag}`)
        .setThumbnail(target.displayAvatarURL({ size: 256 }))
        .setDescription(user.profile_bio || '*(No bio set)*')
        .addFields(
          { name: '💰 Balance', value: `🪙 ${total.toLocaleString()}`, inline: true },
          { name: '⭐ Reputation', value: `${user.reputation || 0}`, inline: true },
          { name: '💍 Married To', value: user.married_to ? `<@${user.married_to}>` : 'Single', inline: true },
          { name: '📅 Account Created', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
        )
        .setFooter({ text: user.married_at ? `Married since: ${new Date(user.married_at * 1000).toLocaleDateString()}` : '' })]
    });
  },
};
