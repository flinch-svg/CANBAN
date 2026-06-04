const { db, ensureGuild } = require('../database');
const { PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const logger = require('../utils/logger');

class TicketService {
  async create(guild, user, reason = 'No reason provided') {
    const existing = db.prepare('SELECT * FROM tickets WHERE guild_id = ? AND user_id = ? AND closed_at IS NULL').get(guild.id, user.id);
    if (existing) return { success: false, reason: 'You already have an open ticket.', channelId: existing.channel_id };

    const settings = ensureGuild(guild.id);
    const ticketNumber = (db.prepare('SELECT COUNT(*) as c FROM tickets WHERE guild_id = ?').get(guild.id)?.c || 0) + 1;

    const channel = await guild.channels.create({
      name: `ticket-${ticketNumber}-${user.username}`.slice(0, 100),
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ...(settings?.mod_role ? [{ id: settings.mod_role, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }] : []),
      ],
    }).catch(e => { logger.error('Ticket channel create error', e); return null; });

    if (!channel) return { success: false, reason: 'Failed to create ticket channel.' };

    db.prepare('INSERT INTO tickets (guild_id, channel_id, user_id) VALUES (?,?,?)').run(guild.id, channel.id, user.id);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_close').setLabel('Close Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('ticket_claim').setLabel('Claim').setEmoji('✋').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket_transcript').setLabel('Transcript').setEmoji('📄').setStyle(ButtonStyle.Secondary),
    );

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`Ticket #${ticketNumber}`)
      .setDescription(`Support will be with you shortly.\n**Reason:** ${reason}`)
      .addFields({ name: 'Created by', value: `${user}`, inline: true })
      .setTimestamp();

    await channel.send({ content: `${user}${settings?.mod_role ? ` <@&${settings.mod_role}>` : ''}`, embeds: [embed], components: [row] });

    return { success: true, channel };
  }

  async close(guild, channelId, closedBy, reason = 'Ticket closed') {
    const ticket = db.prepare('SELECT * FROM tickets WHERE guild_id = ? AND channel_id = ?').get(guild.id, channelId);
    if (!ticket) return false;

    // Generate simple transcript
    const channel = guild.channels.cache.get(channelId);
    let transcript = `Ticket closed by ${closedBy.tag}\nReason: ${reason}\nClosed at: ${new Date().toISOString()}\n\n`;

    if (channel) {
      const messages = await channel.messages.fetch({ limit: 100 }).catch(() => null);
      if (messages) {
        const sorted = [...messages.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
        transcript += sorted.map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '(embed/attachment)'}`).join('\n');
      }
    }

    db.prepare('UPDATE tickets SET closed_at = ?, transcript = ? WHERE id = ?').run(Math.floor(Date.now() / 1000), transcript, ticket.id);

    // DM transcript to user
    const user = await guild.client.users.fetch(ticket.user_id).catch(() => null);
    if (user) {
      user.send(`Your ticket in **${guild.name}** has been closed.\n**Reason:** ${reason}`).catch(() => {});
    }

    // Delete channel after delay
    setTimeout(() => channel?.delete().catch(() => {}), 5000);
    return true;
  }

  async claim(guild, channelId, claimerId) {
    db.prepare('UPDATE tickets SET claimer_id = ? WHERE guild_id = ? AND channel_id = ?').run(claimerId, guild.id, channelId);
  }
}

module.exports = new TicketService();
