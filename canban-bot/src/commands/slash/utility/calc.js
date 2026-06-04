const { SlashCommandBuilder } = require('discord.js');
const { safeMath } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('calc')
    .setDescription('Evaluate a math expression safely')
    .addStringOption(o => o.setName('expression').setDescription('Math expression').setRequired(true)),
  async execute(interaction) {
    const expr = interaction.options.getString('expression');
    const result = safeMath(expr);
    if (result === null) return interaction.reply({ embeds: [embeds.error('Invalid Expression', 'Could not evaluate that expression.')], ephemeral: true });
    await interaction.reply({ embeds: [embeds.info('🧮 Calculator', `**Input:** \`${expr}\`\n**Result:** \`${result}\``)] });
  },
};
