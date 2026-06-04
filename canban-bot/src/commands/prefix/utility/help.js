const { EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  name: 'help',
  description: 'List all commands or get info on a specific command',
  usage: 'help [command]',
  aliases: ['h', 'commands'],
  async execute(message, args, client) {
    if (args[0]) {
      const cmd = client.commandHandler.commands.get(args[0]) || client.commandHandler.commands.get(client.commandHandler.aliases.get(args[0]));
      if (!cmd) return message.reply(`No command found: \`${args[0]}\``);
      const e = new EmbedBuilder().setColor(config.colors.info)
        .setTitle(`📖 ${cmd.name}`)
        .setDescription(cmd.description || 'No description')
        .addFields(
          { name: 'Aliases', value: cmd.aliases?.join(', ') || 'None', inline: true },
          { name: 'Usage', value: `\`${cmd.usage || cmd.name}\``, inline: true },
          { name: 'Category', value: cmd.category || 'misc', inline: true },
        );
      return message.reply({ embeds: [e] });
    }

    const categories = {};
    for (const [, cmd] of client.commandHandler.commands) {
      const cat = cmd.category || 'misc';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(cmd.name);
    }

    const catEmojis = { utility: '🔧', fun: '🎮', economy: '💰', moderation: '🔨', admin: '⚙️', owner: '👑', misc: '📦' };
    const embed = new EmbedBuilder().setColor(config.colors.info).setTitle('📋 CANBAN Commands').setFooter({ text: `Use ${config.prefix}help <command> for details` });
    for (const [cat, cmds] of Object.entries(categories)) {
      embed.addFields({ name: `${catEmojis[cat] || '📦'} ${cat.charAt(0).toUpperCase() + cat.slice(1)}`, value: cmds.map(c => `\`${c}\``).join(', ') });
    }
    message.reply({ embeds: [embed] });
  },
};
