const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

function decodeHtml(str) {
  return str.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'");
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trivia')
    .setDescription('Play a trivia question')
    .addStringOption(o => o.setName('category').setDescription('Category').setRequired(false).addChoices(
      { name: 'General', value: '9' }, { name: 'Science', value: '17' }, { name: 'History', value: '23' },
      { name: 'Sports', value: '21' }, { name: 'Music', value: '12' }, { name: 'Movies', value: '11' }
    )),
  async execute(interaction) {
    await interaction.deferReply();
    const cat = interaction.options.getString('category') || '9';
    try {
      const res = await axios.get(`https://opentdb.com/api.php?amount=1&type=multiple&category=${cat}`);
      const q = res.data.results[0];
      const question = decodeHtml(q.question);
      const correct = decodeHtml(q.correct_answer);
      const all = [...q.incorrect_answers.map(decodeHtml), correct].sort(() => Math.random() - 0.5);

      const gameId = `trivia_${interaction.id}`;
      const row = new ActionRowBuilder().addComponents(
        all.map((opt, i) => new ButtonBuilder().setCustomId(`${gameId}_${i}`).setLabel(opt.slice(0, 80)).setStyle(ButtonStyle.Primary))
      );

      const embed = new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle('❓ Trivia')
        .setDescription(`**${question}**`)
        .setFooter({ text: `Difficulty: ${q.difficulty} | Category: ${q.category}` });

      await interaction.editReply({ embeds: [embed], components: [row] });

      const handler = async (btn) => {
        if (!btn.customId.startsWith(gameId)) return;
        const idx = parseInt(btn.customId.split('_').pop());
        const chosen = all[idx];
        const won = chosen === correct;
        if (won) {
          const { ensureUser, db } = require('../../../database');
          ensureUser(btn.user.id);
          db.prepare('UPDATE users SET reputation = reputation + 1 WHERE id = ?').run(btn.user.id);
        }
        const updated = EmbedBuilder.from(embed)
          .setColor(won ? config.colors.success : config.colors.error)
          .addFields({ name: won ? '✅ Correct!' : '❌ Wrong!', value: `Correct answer: **${correct}**` });
        await btn.update({ embeds: [updated], components: [] });
      };

      interaction.client.buttonHandler.register(gameId, handler);
      setTimeout(() => interaction.editReply({ components: [] }).catch(() => {}), 30000);
    } catch {
      await interaction.editReply({ embeds: [embeds.error('API Error', 'Could not fetch a trivia question.')] });
    }
  },
};
