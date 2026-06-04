const { db } = require('../database');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const logger = require('../utils/logger');

class GiveawayService {
  async create(client, { guildId, channelId, hostId, prize, winnerCount, endsAt }) {
    const ch = client.channels.cache.get(channelId);
    if (!ch) return null;

    const endsAtSec = Math.floor(endsAt / 1000);
    const embed = new EmbedBuilder()
      .setColor(0xFEE75C)
      .setTitle('🎉 GIVEAWAY')
      .setDescription(`**${prize}**\n\nClick the button below to enter!\nEnds: <t:${endsAtSec}:R>\nHosted by: <@${hostId}>`)
      .addFields({ name: 'Winners', value: String(winnerCount), inline: true }, { name: 'Entries', value: '0', inline: true })
      .setTimestamp(endsAt);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('giveaway_enter').setLabel('Enter').setEmoji('🎉').setStyle(ButtonStyle.Primary),
    );

    const msg = await ch.send({ embeds: [embed], components: [row] });

    db.prepare('INSERT INTO giveaways (guild_id, channel_id, message_id, prize, winner_count, host_id, ends_at) VALUES (?,?,?,?,?,?,?)')
      .run(guildId, channelId, msg.id, prize, winnerCount, hostId, endsAtSec);

    const giveaway = db.prepare('SELECT * FROM giveaways WHERE message_id = ?').get(msg.id);

    // Schedule end
    const delay = endsAt - Date.now();
    if (delay > 0 && delay < 2147483647) {
      setTimeout(() => this.end(client, giveaway.id), delay);
    }

    return giveaway;
  }

  async end(client, giveawayId) {
    const giveaway = db.prepare('SELECT * FROM giveaways WHERE id = ?').get(giveawayId);
    if (!giveaway || giveaway.ended) return;

    const entries = JSON.parse(giveaway.entries || '[]');
    const winners = this.pickWinners(entries, giveaway.winner_count);

    db.prepare('UPDATE giveaways SET ended = 1, winners = ? WHERE id = ?').run(JSON.stringify(winners), giveawayId);

    try {
      const ch = client.channels.cache.get(giveaway.channel_id);
      if (!ch) return;
      const msg = await ch.messages.fetch(giveaway.message_id).catch(() => null);

      const embed = new EmbedBuilder()
        .setColor(winners.length ? 0x57F287 : 0xED4245)
        .setTitle('🎉 GIVEAWAY ENDED')
        .setDescription(`**${giveaway.prize}**\n${winners.length ? `Winners: ${winners.map(w => `<@${w}>`).join(', ')}` : 'No valid entries.'}`)
        .setTimestamp();

      if (msg) await msg.edit({ embeds: [embed], components: [] }).catch(() => {});
      if (winners.length) {
        await ch.send({ content: `🎉 Congratulations ${winners.map(w => `<@${w}>`).join(', ')}! You won **${giveaway.prize}**!` }).catch(() => {});
      }
    } catch (e) {
      logger.error('Giveaway end error', e);
    }
  }

  pickWinners(entries, count) {
    const shuffled = [...entries].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  async enter(userId, messageId) {
    const giveaway = db.prepare('SELECT * FROM giveaways WHERE message_id = ? AND ended = 0').get(messageId);
    if (!giveaway) return { success: false, reason: 'Giveaway not found or ended.' };

    const entries = JSON.parse(giveaway.entries || '[]');
    if (entries.includes(userId)) return { success: false, reason: 'You are already entered!' };

    entries.push(userId);
    db.prepare('UPDATE giveaways SET entries = ? WHERE id = ?').run(JSON.stringify(entries), giveaway.id);
    return { success: true, count: entries.length };
  }

  async reroll(client, messageId) {
    const giveaway = db.prepare('SELECT * FROM giveaways WHERE message_id = ? AND ended = 1').get(messageId);
    if (!giveaway) return null;

    const entries = JSON.parse(giveaway.entries || '[]');
    const winners = this.pickWinners(entries, giveaway.winner_count);
    db.prepare('UPDATE giveaways SET winners = ? WHERE id = ?').run(JSON.stringify(winners), giveaway.id);
    return winners;
  }

  scheduleAll(client) {
    const active = db.prepare('SELECT * FROM giveaways WHERE ended = 0').all();
    for (const g of active) {
      const delay = g.ends_at * 1000 - Date.now();
      if (delay <= 0) {
        this.end(client, g.id);
      } else if (delay < 2147483647) {
        setTimeout(() => this.end(client, g.id), delay);
      }
    }
  }
}

module.exports = new GiveawayService();
