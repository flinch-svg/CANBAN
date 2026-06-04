const { SlashCommandBuilder } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setbio')
    .setDescription('Set your profile bio')
    .addStringOption(o => o.setName('bio').setDescription('Your bio (max 200 chars)').setRequired(true)),
  async execute(interaction) {
    const bio = interaction.options.getString('bio').slice(0, 200);
    ensureUser(interaction.user.id);
    db.prepare('UPDATE users SET profile_bio = ? WHERE id = ?').run(bio, interaction.user.id);
    await interaction.reply({ embeds: [embeds.success('Bio Set', `Your bio has been updated.`)] });
  },
};
