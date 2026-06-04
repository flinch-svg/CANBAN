const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'coinflip',
  description: 'Flip a coin',
  aliases: ['cf', 'flip'],
  async execute(message) {
    const result = Math.random() < 0.5 ? 'Heads 🦅' : 'Tails 🪙';
    message.reply({ embeds: [embeds.info('🪙 Coin Flip', `**${result}**`)] });
  },
};
