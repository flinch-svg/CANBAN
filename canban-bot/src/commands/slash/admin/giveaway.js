const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const giveawayService = require('../../../services/GiveawayService');
const { db } = require('../../../database');
const { parse, formatLong } = require('../../../utils/timeParser');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Manage giveaways')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('start').setDescription('Start a giveaway')
      .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 1h, 7d)').setRequired(true))
      .addIntegerOption(o => o.setName('winners').setDescription('Number of winners').setRequired(true).setMinValue(1).setMaxValue(20))
      .addStringOption(o => o.setName('prize').setDescription('Prize description').setRequired(true))
      .addChannelOption(o => o.setName('channel').setDescription('Channel (defaults to current)').setRequired(false)))
    .addSubcommand(s => s.setName('end').setDescription('End a giveaway early')
      .addStringOption(o => o.setName('messageid').setDescription('Giveaway message ID').setRequired(true)))
    .addSubcommand(s => s.setName('reroll').setDescription('Reroll a giveaway')
      .addStringOption(o => o.setName('messageid').setDescription('Giveaway message ID').setRequired(true)))
    .addSubcommand(s => s.setName('delete').setDescription('Delete a giveaway')
      .addStringOption(o => o.setName('messageid').setDescription('Giveaway message ID').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List active giveaways')),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
      const durationStr = interaction.options.getString('duration');
      const winners = interaction.options.getInteger('winners');
      const prize = interaction.options.getString('prize');
      const channel = interaction.options.getChannel('channel') || interaction.channel;
      const ms = parse(durationStr);
      if (!ms) return interaction.reply({ embeds: [embeds.error('Invalid Duration', 'Use formats like `1h`, `7d`.')], ephemeral: true });

      const giveaway = await giveawayService.create(client, {
        guildId: interaction.guild.id,
        channelId: channel.id,
        hostId: interaction.user.id,
        prize,
        winnerCount: winners,
        endsAt: Date.now() + ms,
      });

      if (!giveaway) return interaction.reply({ embeds: [embeds.error('Error', 'Could not create giveaway.')], ephemeral: true });
      return interaction.reply({ embeds: [embeds.success('Giveaway Started', `Giveaway for **${prize}** started in ${channel}!\nEnds in ${formatLong(ms)}`)], ephemeral: true });
    }

    if (sub === 'end') {
      const msgId = interaction.options.getString('messageid');
      const giveaway = db.prepare('SELECT * FROM giveaways WHERE message_id = ? AND guild_id = ?').get(msgId, interaction.guild.id);
      if (!giveaway) return interaction.reply({ embeds: [embeds.error('Not Found', 'Giveaway not found.')], ephemeral: true });
      await giveawayService.end(client, giveaway.id);
      return interaction.reply({ embeds: [embeds.success('Ended', 'Giveaway ended early.')], ephemeral: true });
    }

    if (sub === 'reroll') {
      const msgId = interaction.options.getString('messageid');
      const winners = await giveawayService.reroll(client, msgId);
      if (!winners) return interaction.reply({ embeds: [embeds.error('Not Found', 'Giveaway not found or not ended.')], ephemeral: true });
      if (!winners.length) return interaction.reply({ embeds: [embeds.error('No Entries', 'No valid entries.')] });
      return interaction.reply({ embeds: [embeds.success('Rerolled!', `New winners: ${winners.map(w => `<@${w}>`).join(', ')}`)] });
    }

    if (sub === 'delete') {
      const msgId = interaction.options.getString('messageid');
      db.prepare('DELETE FROM giveaways WHERE message_id = ? AND guild_id = ?').run(msgId, interaction.guild.id);
      const msg = await interaction.channel.messages.fetch(msgId).catch(() => null);
      if (msg) await msg.delete().catch(() => {});
      return interaction.reply({ embeds: [embeds.success('Deleted', 'Giveaway deleted.')], ephemeral: true });
    }

    if (sub === 'list') {
      const active = db.prepare("SELECT * FROM giveaways WHERE guild_id = ? AND ended = 0").all(interaction.guild.id);
      if (!active.length) return interaction.reply({ embeds: [embeds.info('No Giveaways', 'No active giveaways.')] });
      const list = active.map(g => `**${g.prize}** — Ends <t:${g.ends_at}:R> — ${g.winner_count} winner(s)`).join('\n');
      return interaction.reply({ embeds: [embeds.info('Active Giveaways', list)] });
    }
  },
};
