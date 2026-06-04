const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription("Get a user's avatar")
    .addUserOption(o => o.setName('user').setDescription('The user').setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const sizes = [256, 512, 1024, 2048];
    const base = user.displayAvatarURL({ size: 2048 });
    const links = sizes.map(s => `[${s}px](${user.displayAvatarURL({ size: s })})`).join(' • ');

    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`🖼️ ${user.tag}'s Avatar`)
        .setImage(base)
        .setDescription(links)]
    });
  },
};
