const { SlashCommandBuilder, codeBlock } = require('discord.js');
const { exec } = require('child_process');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('exec')
    .setDescription('Execute a shell command (owner only)')
    .addStringOption(o => o.setName('command').setDescription('Command to execute').setRequired(true)),
  ownerOnly: true,
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const command = interaction.options.getString('command');
    exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
      const output = (stdout || stderr || error?.message || 'No output').slice(0, 1990);
      interaction.editReply({ embeds: [embeds.info('Exec Result', codeBlock('sh', output))] });
    });
  },
};
