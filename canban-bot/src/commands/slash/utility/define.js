const { SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('define')
    .setDescription('Define a word using Urban Dictionary')
    .addStringOption(o => o.setName('word').setDescription('Word to define').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const word = interaction.options.getString('word');
    try {
      const res = await axios.get(`https://api.urbandictionary.com/v0/define?term=${encodeURIComponent(word)}`);
      const entry = res.data.list?.[0];
      if (!entry) return interaction.editReply({ embeds: [embeds.error('Not Found', `No definition found for **${word}**.`)] });
      const def = entry.definition.replace(/\[|\]/g, '').slice(0, 1024);
      const ex = entry.example.replace(/\[|\]/g, '').slice(0, 512);
      await interaction.editReply({
        embeds: [embeds.info(`📖 ${word}`, def, [
          { name: 'Example', value: ex || '(none)' },
          { name: '👍 / 👎', value: `${entry.thumbs_up} / ${entry.thumbs_down}`, inline: true },
        ])]
      });
    } catch {
      await interaction.editReply({ embeds: [embeds.error('API Error', 'Could not fetch definition.')] });
    }
  },
};
