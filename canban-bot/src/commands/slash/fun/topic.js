const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

const topics = [
  'What is something most people don\'t know about you?', 'If you could visit any place in the world, where would it be?',
  'What\'s the most adventurous thing you\'ve ever done?', 'What skill do you wish you had?', 'What game changed your life?',
  'What\'s your go-to comfort food?', 'Would you rather explore space or the deep ocean?', 'What show could you rewatch forever?',
  'What\'s your best childhood memory?', 'What would you do with a million dollars?', 'Hot takes: pineapple on pizza — yes or no?',
];

module.exports = {
  data: new SlashCommandBuilder().setName('topic').setDescription('Get a random conversation starter'),
  async execute(interaction) {
    await interaction.reply({ embeds: [embeds.info('💬 Conversation Topic', topics[Math.floor(Math.random() * topics.length)])] });
  },
};
