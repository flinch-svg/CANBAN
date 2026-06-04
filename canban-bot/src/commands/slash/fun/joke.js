const { SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('joke').setDescription('Get a random joke'),
  async execute(interaction) {
    await interaction.deferReply();
    try {
      const res = await axios.get('https://official-joke-api.appspot.com/random_joke');
      await interaction.editReply({ embeds: [embeds.info('😂 Joke', `${res.data.setup}\n\n||${res.data.punchline}||`)] });
    } catch {
      const jokes = ['Why do programmers prefer dark mode? Because light attracts bugs!', 'I asked the librarian for books about paranoia. She whispered "They\'re right behind you!"'];
      await interaction.editReply({ embeds: [embeds.info('😂 Joke', jokes[Math.floor(Math.random() * jokes.length)])] });
    }
  },
};
