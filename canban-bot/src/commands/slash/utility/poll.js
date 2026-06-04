const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Create a button-based poll')
    .addStringOption(o => o.setName('question').setDescription('Poll question').setRequired(true))
    .addStringOption(o => o.setName('options').setDescription('Options separated by | (max 5)').setRequired(true)),
  async execute(interaction) {
    const question = interaction.options.getString('question');
    const rawOptions = interaction.options.getString('options').split('|').map(o => o.trim()).filter(Boolean).slice(0, 5);
    if (rawOptions.length < 2) return interaction.reply({ content: 'You need at least 2 options!', ephemeral: true });

    const pollId = `poll_${interaction.id}`;
    const votes = {};
    rawOptions.forEach((_, i) => votes[i] = new Set());

    const { pollCache } = require('../../../cache');
    pollCache.set(pollId, { question, options: rawOptions, votes, userId: interaction.user.id });

    const buttons = rawOptions.map((opt, i) =>
      new ButtonBuilder().setCustomId(`${pollId}_${i}`).setLabel(opt).setStyle(ButtonStyle.Primary)
    );
    const rows = [];
    for (let i = 0; i < buttons.length; i += 5) rows.push(new ActionRowBuilder().addComponents(buttons.slice(i, i + 5)));

    const embed = new EmbedBuilder()
      .setColor(config.colors.info)
      .setTitle('📊 ' + question)
      .setDescription(rawOptions.map((o, i) => `**${i + 1}.** ${o} — 0 votes`).join('\n'))
      .setFooter({ text: `Poll by ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], components: rows });

    // Handle poll votes via buttonHandler
    const client = interaction.client;
    const handler = async (btn) => {
      if (!btn.customId.startsWith(pollId)) return;
      const idx = parseInt(btn.customId.split('_').pop());
      const poll = pollCache.get(pollId);
      if (!poll) return btn.reply({ content: 'Poll expired.', ephemeral: true });

      // Toggle vote
      Object.values(poll.votes).forEach(s => s.delete(btn.user.id));
      poll.votes[idx].add(btn.user.id);

      const total = Object.values(poll.votes).reduce((a, s) => a + s.size, 0);
      const updatedEmbed = EmbedBuilder.from(embed)
        .setDescription(rawOptions.map((o, i) => {
          const count = poll.votes[i].size;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return `**${i + 1}.** ${o} — ${count} votes (${pct}%)`;
        }).join('\n'));

      await btn.update({ embeds: [updatedEmbed], components: rows });
    };

    client.buttonHandler.register(pollId, handler);
    setTimeout(() => pollCache.delete(pollId), 24 * 60 * 60 * 1000);
  },
};
