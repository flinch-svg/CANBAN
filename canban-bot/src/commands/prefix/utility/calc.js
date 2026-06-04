const { safeMath } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'calc',
  description: 'Calculate a math expression',
  usage: 'calc <expression>',
  async execute(message, args) {
    if (!args.length) return message.reply({ embeds: [embeds.error('Usage', 'Provide a math expression.')] });
    const expr = args.join(' ');
    const result = safeMath(expr);
    if (result === null) return message.reply({ embeds: [embeds.error('Invalid', 'Could not evaluate that expression.')] });
    message.reply({ embeds: [embeds.info('🧮 Calc', `**${expr}** = \`${result}\``)] });
  },
};
