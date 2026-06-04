const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

const X = '❌', O = '⭕', EMPTY = '⬛';

function checkWin(board, symbol) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return wins.some(w => w.every(i => board[i] === symbol));
}

function buildComponents(board, disabled = false) {
  const rows = [];
  for (let r = 0; r < 3; r++) {
    const row = new ActionRowBuilder();
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const cell = board[idx];
      row.addComponents(new ButtonBuilder()
        .setCustomId(`ttt_${idx}`)
        .setLabel(cell === EMPTY ? '\u200b' : cell)
        .setStyle(cell === X ? ButtonStyle.Danger : cell === O ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setDisabled(disabled || cell !== EMPTY));
    }
    rows.push(row);
  }
  return rows;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tictactoe')
    .setDescription('Play Tic-Tac-Toe against another user')
    .addUserOption(o => o.setName('user').setDescription('Opponent').setRequired(true)),
  async execute(interaction) {
    const opponent = interaction.options.getUser('user');
    if (opponent.id === interaction.user.id) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't play against yourself.")], ephemeral: true });
    if (opponent.bot) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't play against a bot.")], ephemeral: true });

    const board = Array(9).fill(EMPTY);
    let turn = interaction.user.id;
    const players = { [interaction.user.id]: X, [opponent.id]: O };
    const gameId = `ttt_${interaction.id}`;

    const buildEmbed = () => new EmbedBuilder()
      .setColor(config.colors.info)
      .setTitle('❌⭕ Tic-Tac-Toe')
      .setDescription(`${interaction.user}: ❌ vs ${opponent}: ⭕\n\nCurrent turn: <@${turn}>`);

    const reply = await interaction.reply({ embeds: [buildEmbed()], components: buildComponents(board), fetchReply: true });

    const handler = async (btn) => {
      if (!btn.customId.startsWith('ttt_') || btn.user.id !== turn) return btn.reply({ content: "It's not your turn!", ephemeral: true });
      const idx = parseInt(btn.customId.split('_')[1]);
      if (board[idx] !== EMPTY) return btn.reply({ content: 'That cell is taken!', ephemeral: true });

      board[idx] = players[btn.user.id];
      const symbol = players[btn.user.id];

      if (checkWin(board, symbol)) {
        return btn.update({ embeds: [buildEmbed().setTitle(`🎉 ${btn.user.username} wins!`).setColor(config.colors.success)], components: buildComponents(board, true) });
      }
      if (!board.includes(EMPTY)) {
        return btn.update({ embeds: [buildEmbed().setTitle("🤝 It's a draw!")], components: buildComponents(board, true) });
      }

      turn = turn === interaction.user.id ? opponent.id : interaction.user.id;
      await btn.update({ embeds: [buildEmbed()], components: buildComponents(board) });
    };

    interaction.client.buttonHandler.register(gameId, handler);
    setTimeout(() => reply.edit({ components: buildComponents(board, true) }).catch(() => {}), 300000);
  },
};
