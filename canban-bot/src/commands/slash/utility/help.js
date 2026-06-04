const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Get help with CANBAN commands')
    .addStringOption(o => o.setName('command').setDescription('Get detailed help for a specific command').setRequired(false)),
  async execute(interaction, client) {
    const cmdName = interaction.options.getString('command');

    if (cmdName) {
      const cmd = client.slashHandler.commands.get(cmdName) || client.commandHandler.commands.get(cmdName);
      if (!cmd) return interaction.reply({ embeds: [embeds.error('Not Found', `No command found: \`${cmdName}\``)], ephemeral: true });

      const data = cmd.data || cmd;
      return interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(config.colors.info)
          .setTitle(`📖 Command: ${data.name || cmd.name}`)
          .setDescription(data.description || cmd.description || 'No description.')
          .addFields(
            { name: 'Category', value: cmd.category || 'Unknown', inline: true },
            { name: 'Cooldown', value: cmd.cooldown || 'default (3s)', inline: true },
            { name: 'Guild Only', value: cmd.guildOnly ? 'Yes' : 'No', inline: true },
            { name: 'Usage', value: cmd.usage || `/${data.name || cmd.name}` },
          )]
      });
    }

    const categories = {};
    for (const [, cmd] of client.slashHandler.commands) {
      const cat = cmd.category || 'misc';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(cmd.data.name);
    }

    const catEmojis = { utility: '🔧', fun: '🎮', economy: '💰', moderation: '🔨', admin: '⚙️', owner: '👑', misc: '📦' };
    const pages = Object.entries(categories).map(([cat, cmds]) =>
      new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`${catEmojis[cat] || '📦'} ${cat.charAt(0).toUpperCase() + cat.slice(1)} Commands`)
        .setDescription(cmds.map(c => `\`/${c}\``).join(', '))
        .setFooter({ text: `CANBAN Bot • /help <command> for details • ${client.slashHandler.commands.size} commands` })
    );

    if (pages.length === 1) return interaction.reply({ embeds: pages });
    const { paginate } = require('../../../utils/paginator');
    await paginate(interaction, pages);
  },
};
