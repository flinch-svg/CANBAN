const { SlashCommandBuilder } = require('discord.js');
const { parse, formatLong } = require('../../../utils/timeParser');
const reminderService = require('../../../services/ReminderService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remind')
    .setDescription('Set a reminder')
    .addStringOption(o => o.setName('time').setDescription('Time (e.g. 10m, 2h, 1d)').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('What to remind you about').setRequired(true))
    .addBooleanOption(o => o.setName('dm').setDescription('Send reminder as DM').setRequired(false)),
  async execute(interaction) {
    const timeStr = interaction.options.getString('time');
    const msg = interaction.options.getString('message');
    const isDm = interaction.options.getBoolean('dm') ?? !interaction.guild;
    const ms = parse(timeStr);
    if (!ms) return interaction.reply({ embeds: [embeds.error('Invalid Time', 'Could not parse that time. Try `10m`, `2h`, `1d`.')], ephemeral: true });
    if (ms > 365 * 24 * 60 * 60 * 1000) return interaction.reply({ embeds: [embeds.error('Too Long', 'Maximum reminder time is 1 year.')], ephemeral: true });

    const remindAt = Date.now() + ms;
    const id = reminderService.add(interaction.user.id, interaction.channel?.id, msg, remindAt, isDm);
    await interaction.reply({ embeds: [embeds.success('Reminder Set', `I'll remind you in **${formatLong(ms)}**.\n> ${msg}\n\nID: \`${id}\``)] });
  },
};
