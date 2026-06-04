const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

const apis = {
  cat: 'https://api.thecatapi.com/v1/images/search',
  dog: 'https://dog.ceo/api/breeds/image/random',
  fox: 'https://randomfox.ca/floof/',
  panda: 'https://some-random-api.com/animal/panda',
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('animal')
    .setDescription('Get a random animal picture')
    .addStringOption(o => o.setName('type').setDescription('Animal type').setRequired(true).addChoices(
      { name: '🐱 Cat', value: 'cat' }, { name: '🐶 Dog', value: 'dog' }, { name: '🦊 Fox', value: 'fox' }, { name: '🐼 Panda', value: 'panda' }
    )),
  async execute(interaction) {
    await interaction.deferReply();
    const type = interaction.options.getString('type');
    try {
      const res = await axios.get(apis[type]);
      const d = res.data;
      let url;
      if (type === 'cat') url = d[0].url;
      else if (type === 'dog') url = d.message;
      else if (type === 'fox') url = d.image;
      else url = d.image;

      await interaction.editReply({
        embeds: [new EmbedBuilder().setColor(config.colors.info).setTitle(`🐾 Random ${type.charAt(0).toUpperCase() + type.slice(1)}`).setImage(url)]
      });
    } catch {
      await interaction.editReply({ embeds: [embeds.error('API Error', 'Could not fetch an image.')] });
    }
  },
};
