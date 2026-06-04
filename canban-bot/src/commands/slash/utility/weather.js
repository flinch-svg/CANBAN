const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('weather')
    .setDescription('Get weather for a city')
    .addStringOption(o => o.setName('city').setDescription('City name').setRequired(true)),
  async execute(interaction) {
    if (!config.openWeatherKey) return interaction.reply({ embeds: [embeds.error('Not Configured', 'OpenWeatherMap API key not set.')], ephemeral: true });
    await interaction.deferReply();
    const city = interaction.options.getString('city');
    try {
      const res = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${config.openWeatherKey}&units=metric`);
      const d = res.data;
      const iconUrl = `https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png`;
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(config.colors.info)
          .setTitle(`🌤️ Weather in ${d.name}, ${d.sys.country}`)
          .setThumbnail(iconUrl)
          .addFields(
            { name: '🌡️ Temperature', value: `${d.main.temp}°C (feels like ${d.main.feels_like}°C)`, inline: true },
            { name: '💧 Humidity', value: `${d.main.humidity}%`, inline: true },
            { name: '💨 Wind', value: `${d.wind.speed} m/s`, inline: true },
            { name: '☁️ Condition', value: d.weather[0].description, inline: true },
            { name: '👁️ Visibility', value: `${(d.visibility / 1000).toFixed(1)} km`, inline: true },
            { name: '🌡️ Min / Max', value: `${d.main.temp_min}°C / ${d.main.temp_max}°C`, inline: true },
          )]
      });
    } catch {
      await interaction.editReply({ embeds: [embeds.error('Not Found', `Could not find weather for **${city}**.`)] });
    }
  },
};
