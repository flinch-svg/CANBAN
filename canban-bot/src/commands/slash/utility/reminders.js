const { SlashCommandBuilder } = require('discord.js');
const reminderService = require('../../../services/ReminderService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('reminders').setDescription('List your pending reminders'),
  async execute(interaction) {
    const list = reminderService.getForUser(interaction.user.id);
    if (!list.length) return interaction.reply({ embeds: [embeds.info('No Reminders', "You don't have any pending reminders.")] });
    const text = list.map((r, i) => `**${i + 1}.** ID: \`${r.id}\` — ${r.message}\n   ⏰ <t:${r.remind_at}:R>`).join('\n\n');
    await interaction.reply({ embeds: [embeds.info('⏰ Your Reminders', text.slice(0, 2048))] });
  },
};
