const { SlashCommandBuilder } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('divorce').setDescription('Divorce your partner'),
  async execute(interaction) {
    const user = ensureUser(interaction.user.id);
    if (!user.married_to) return interaction.reply({ embeds: [embeds.error('Not Married', "You're not married.")], ephemeral: true });
    db.prepare('UPDATE users SET married_to = NULL, married_at = NULL WHERE id = ?').run(interaction.user.id);
    db.prepare('UPDATE users SET married_to = NULL, married_at = NULL WHERE id = ?').run(user.married_to);
    await interaction.reply({ embeds: [embeds.success('Divorced', `You and <@${user.married_to}> are now divorced. 💔`)] });
  },
};
