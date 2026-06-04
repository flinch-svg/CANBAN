const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'eval',
  description: 'Evaluate code (owner only)',
  ownerOnly: true,
  async execute(message, args, client) {
    const code = args.join(' ');
    if (!code) return message.reply('Provide code to eval.');
    try {
      let result = eval(code);
      if (result instanceof Promise) result = await result;
      const output = typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result);
      message.reply({ embeds: [embeds.success('Eval', `\`\`\`js\n${output.slice(0, 1900)}\n\`\`\``)] });
    } catch (e) {
      message.reply({ embeds: [embeds.error('Error', `\`\`\`js\n${e.message.slice(0, 1900)}\n\`\`\``)] });
    }
  },
};
