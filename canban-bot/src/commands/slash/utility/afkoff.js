const { SlashCommandBuilder } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('afkoff').setDescription('Remove your AFK status'),
  async execute(interaction) {
    ensureUser(interaction.user.id);
    db.prepare('UPDATE users SET afk = 0, afk_reason = NULL, afk_since = NULL WHERE id = ?').run(interaction.user.id);
    await interaction.reply({ embeds: [embeds.success('AFK Removed', 'Your AFK status has been removed.')] });
  },
};
