const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('meme').setDescription('Get a random meme'),
  async execute(interaction) {
    await interaction.deferReply();
    try {
      const subs = ['memes', 'dankmemes', 'me_irl'];
      const sub = subs[Math.floor(Math.random() * subs.length)];
      const res = await axios.get(`https://meme-api.com/gimme/${sub}`);
      const meme = res.data;
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(config.colors.info)
          .setTitle(meme.title.slice(0, 256))
          .setImage(meme.url)
          .setFooter({ text: `👍 ${meme.ups} • r/${meme.subreddit}` })]
      });
    } catch {
      await interaction.editReply({ embeds: [embeds.error('API Error', 'Could not fetch a meme right now.')] });
    }
  },
};
