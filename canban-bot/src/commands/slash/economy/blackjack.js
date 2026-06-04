const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const { parseAmount } = require('../../../utils/validators');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

const SUITS = ['♠', '♥', '♦', '♣'];
const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function newDeck() {
  const deck = [];
  for (const s of SUITS) for (const v of VALUES) deck.push(`${v}${s}`);
  return deck.sort(() => Math.random() - 0.5);
}

function cardValue(card) {
  const v = card.slice(0, -1);
  if (v === 'A') return 11;
  if (['J', 'Q', 'K'].includes(v)) return 10;
  return parseInt(v);
}

function handValue(hand) {
  let total = hand.reduce((a, c) => a + cardValue(c), 0);
  let aces = hand.filter(c => c.startsWith('A')).length;
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

function handStr(hand) { return hand.join(' '); }

module.exports = {
  data: new SlashCommandBuilder()
    .setName('blackjack')
    .setDescription('Play blackjack against the house')
    .addStringOption(o => o.setName('bet').setDescription('Bet amount').setRequired(true)),
  async execute(interaction) {
    const user = economyService.getUser(interaction.user.id);
    const bet = parseAmount(interaction.options.getString('bet'), user.balance);
    if (!bet || bet <= 0 || bet > user.balance) return interaction.reply({ embeds: [embeds.error('Invalid Bet', `You have 🪙 ${user.balance.toLocaleString()}.`)], ephemeral: true });

    economyService.removeBalance(interaction.user.id, bet);
    const deck = newDeck();
    let playerHand = [deck.pop(), deck.pop()];
    let dealerHand = [deck.pop(), deck.pop()];

    const gameId = `bj_${interaction.id}`;
    const state = { deck, playerHand, dealerHand, bet, done: false };

    const buildEmbed = (showDealer = false) => new EmbedBuilder()
      .setColor(config.colors.info)
      .setTitle('🃏 Blackjack')
      .addFields(
        { name: `Your Hand (${handValue(playerHand)})`, value: handStr(playerHand) },
        { name: `Dealer's Hand (${showDealer ? handValue(dealerHand) : '?'})`, value: showDealer ? handStr(dealerHand) : `${dealerHand[0]} ?` },
      )
      .setFooter({ text: `Bet: 🪙 ${bet.toLocaleString()}` });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`${gameId}_hit`).setLabel('Hit').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId(`${gameId}_stand`).setLabel('Stand').setStyle(ButtonStyle.Secondary),
    );

    const pVal = handValue(playerHand);
    if (pVal === 21) {
      economyService.addBalance(interaction.user.id, Math.floor(bet * 2.5));
      return interaction.reply({ embeds: [buildEmbed(true).setTitle('🃏 Blackjack! You Win!').setColor(config.colors.success)] });
    }

    await interaction.reply({ embeds: [buildEmbed()], components: [row] });

    const handler = async (btn) => {
      if (!btn.customId.startsWith(gameId) || btn.user.id !== interaction.user.id) return;
      if (state.done) return btn.reply({ content: 'Game is over.', ephemeral: true });

      const action = btn.customId.split('_').pop();

      if (action === 'hit') {
        state.playerHand.push(state.deck.pop());
        const val = handValue(state.playerHand);
        if (val > 21) {
          state.done = true;
          return btn.update({ embeds: [buildEmbed(true).setTitle('💥 Bust! You Lose!').setColor(config.colors.error)], components: [] });
        }
        if (val === 21) {
          // Auto-stand
          return handleStand(btn, state);
        }
        return btn.update({ embeds: [buildEmbed()], components: [row] });
      }

      if (action === 'stand') return handleStand(btn, state);
    };

    async function handleStand(btn, s) {
      s.done = true;
      while (handValue(s.dealerHand) < 17) s.dealerHand.push(s.deck.pop());
      const pv = handValue(s.playerHand);
      const dv = handValue(s.dealerHand);
      let title, color;
      if (dv > 21 || pv > dv) { economyService.addBalance(interaction.user.id, bet * 2); title = '✅ You Win!'; color = config.colors.success; }
      else if (pv === dv) { economyService.addBalance(interaction.user.id, bet); title = '🤝 Tie!'; color = config.colors.warning; }
      else { title = '❌ Dealer Wins!'; color = config.colors.error; }
      return btn.update({ embeds: [buildEmbed(true).setTitle(`🃏 Blackjack — ${title}`).setColor(color)], components: [] });
    }

    interaction.client.buttonHandler.register(gameId, handler);
    setTimeout(() => { state.done = true; }, 120000);
  },
};
