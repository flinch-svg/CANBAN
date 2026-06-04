const { SlashCommandBuilder, codeBlock } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('eval')
    .setDescription('Evaluate JavaScript code (owner only)')
    .addStringOption(o => o.setName('code').setDescription('Code to evaluate').setRequired(true)),
  ownerOnly: true,
  async execute(interaction, client) {
    const code = interaction.options.getString('code');
    await interaction.deferReply({ ephemeral: true });
    try {
      let result = eval(code);
      if (result instanceof Promise) result = await result;
      const output = typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result);
      await interaction.editReply({ embeds: [embeds.success('Eval Result', codeBlock('js', output.slice(0, 1990)))] });
    } catch (e) {
      await interaction.editReply({ embeds: [embeds.error('Eval Error', codeBlock('js', e.message.slice(0, 1990)))] });
    }
  },
};
