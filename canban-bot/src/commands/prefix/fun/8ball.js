const { EIGHTBALL_RESPONSES } = require('../../../constants');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: '8ball',
  description: 'Ask the magic 8-ball',
  aliases: ['8b'],
  usage: '8ball <question>',
  async execute(message, args) {
    if (!args.length) return message.reply({ embeds: [embeds.error('Usage', 'Ask a question!')] });
    const q = args.join(' ');
    const r = EIGHTBALL_RESPONSES[Math.floor(Math.random() * EIGHTBALL_RESPONSES.length)];
    message.reply({ embeds: [embeds.info('🎱 Magic 8-Ball', `**Q:** ${q}\n**A:** ${r}`)] });
  },
};
