const { SlashCommandBuilder } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const { isValidHex } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = require('../utility/setbio');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setcolor')
    .setDescription('Set your profile card color')
    .addStringOption(o => o.setName('color').setDescription('Hex color (e.g. FF5733)').setRequired(true)),
  async execute(interaction) {
    const color = interaction.options.getString('color').replace('#', '');
    if (!isValidHex(color)) return interaction.reply({ embeds: [embeds.error('Invalid Hex', 'Provide a valid hex color like `FF5733`.')], ephemeral: true });
    ensureUser(interaction.user.id);
    db.prepare('UPDATE users SET profile_color = ? WHERE id = ?').run(color, interaction.user.id);
    await interaction.reply({ embeds: [embeds.success('Color Set', 'Profile color updated!')] });
  },
};
