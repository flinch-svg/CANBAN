const economyService = require('../../../services/EconomyService');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'daily',
  description: 'Claim your daily reward',
  async execute(message) {
    const result = economyService.daily(message.author.id);
    if (!result.success) return message.reply({ embeds: [embeds.error('Already Claimed', `Next daily: <t:${Math.floor(result.nextReset / 1000)}:R>`)] });
    message.reply({ embeds: [embeds.success('Daily Reward', `You received **🪙 ${result.amount.toLocaleString()}**! Streak: ${result.streak}`)] });
  },
};
