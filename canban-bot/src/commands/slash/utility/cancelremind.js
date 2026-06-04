const { SlashCommandBuilder } = require('discord.js');
const reminderService = require('../../../services/ReminderService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cancelremind')
    .setDescription('Cancel a reminder by ID')
    .addIntegerOption(o => o.setName('id').setDescription('Reminder ID').setRequired(true)),
  async execute(interaction) {
    const id = interaction.options.getInteger('id');
    reminderService.delete(id, interaction.user.id);
    await interaction.reply({ embeds: [embeds.success('Cancelled', `Reminder \`${id}\` has been cancelled.`)] });
  },
};
