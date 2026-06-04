const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { HANGMAN_WORDS } = require('../../../constants');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

const STAGES = [
  '```\n  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========```',
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hangman')
    .setDescription('Play hangman')
    .addStringOption(o => o.setName('category').setDescription('Category').setRequired(false).addChoices(
      { name: 'General', value: 'general' }, { name: 'Animals', value: 'animals' }, { name: 'Countries', value: 'countries' }
    )),
  async execute(interaction) {
    const cat = interaction.options.getString('category') || 'general';
    const words = HANGMAN_WORDS[cat] || HANGMAN_WORDS.general;
    const word = words[Math.floor(Math.random() * words.length)];
    const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

    let guessed = [];
    let wrong = 0;
    const gameId = `hang_${interaction.id}`;

    const display = () => word.split('').map(c => guessed.includes(c) ? c.toUpperCase() : '_').join(' ');
    const buildEmbed = () => new EmbedBuilder()
      .setColor(wrong >= 6 ? config.colors.error : wrong >= 4 ? config.colors.warning : config.colors.info)
      .setTitle('🪢 Hangman')
      .addFields(
        { name: 'Word', value: `\`${display()}\`` },
        { name: 'Guessed', value: guessed.join(', ') || '—', inline: true },
        { name: 'Wrong', value: `${wrong}/6`, inline: true },
      )
      .setDescription(STAGES[wrong]);

    const buildRows = (disabled = false) => {
      const rows = [];
      for (let i = 0; i < 26; i += 7) {
        rows.push(new ActionRowBuilder().addComponents(
          letters.slice(i, i + 7).map(l => new ButtonBuilder()
            .setCustomId(`${gameId}_${l}`)
            .setLabel(l.toUpperCase())
            .setStyle(guessed.includes(l) ? ButtonStyle.Secondary : ButtonStyle.Primary)
            .setDisabled(disabled || guessed.includes(l))
          )
        ));
      }
      return rows.slice(0, 5);
    };

    await interaction.reply({ embeds: [buildEmbed()], components: buildRows() });

    const handler = async (btn) => {
      if (!btn.customId.startsWith(gameId) || btn.user.id !== interaction.user.id) return btn.reply({ content: 'Not your game!', ephemeral: true });
      const letter = btn.customId.split('_')[2];
      if (guessed.includes(letter)) return btn.reply({ content: 'Already guessed!', ephemeral: true });
      guessed.push(letter);
      if (!word.includes(letter)) wrong++;

      const won = word.split('').every(c => guessed.includes(c));
      const lost = wrong >= 6;

      if (won) return btn.update({ embeds: [buildEmbed().setTitle('🎉 You Won!').setDescription(`The word was: **${word}**`).setColor(config.colors.success)], components: buildRows(true) });
      if (lost) return btn.update({ embeds: [buildEmbed().setTitle('💀 You Lost!').setDescription(`The word was: **${word}**`).setColor(config.colors.error)], components: buildRows(true) });
      await btn.update({ embeds: [buildEmbed()], components: buildRows() });
    };

    interaction.client.buttonHandler.register(gameId, handler);
    setTimeout(() => interaction.editReply({ components: buildRows(true) }).catch(() => {}), 300000);
  },
};
