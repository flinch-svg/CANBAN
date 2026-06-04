const { SlashCommandBuilder } = require('discord.js');
const { randomBytes } = require('crypto');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('password')
    .setDescription('Generate a secure password')
    .addIntegerOption(o => o.setName('length').setDescription('Password length (8-64)').setRequired(false).setMinValue(8).setMaxValue(64)),
  async execute(interaction) {
    const len = interaction.options.getInteger('length') || 16;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    const bytes = randomBytes(len);
    const pwd = Array.from(bytes).map(b => chars[b % chars.length]).join('');
    await interaction.reply({ embeds: [embeds.success('🔐 Password Generated', `\`\`\`${pwd}\`\`\`\nLength: **${len}** characters\n⚠️ Do not share this!`)], ephemeral: true });
  },
};
