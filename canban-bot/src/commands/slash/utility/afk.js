const { SlashCommandBuilder } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Set your AFK status')
    .addStringOption(o => o.setName('reason').setDescription('AFK reason').setRequired(false)),
  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'AFK';
    ensureUser(interaction.user.id);
    db.prepare('UPDATE users SET afk = 1, afk_reason = ?, afk_since = ? WHERE id = ?').run(reason, Math.floor(Date.now() / 1000), interaction.user.id);
    await interaction.reply({ embeds: [embeds.success('AFK Set', `I'll notify people who mention you.\n**Reason:** ${reason}`)] });
  },
};
