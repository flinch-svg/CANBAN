const { db, ensureGuild } = require('../database');
const { trackMessage } = require('../cache');
const logger = require('../utils/logger');
const timeParser = require('../utils/timeParser');

const SCAM_DOMAINS = ['discord-nitro.gift', 'discordnitro.gift', 'steamgift.com', 'free-nitro.ru', 'dlscord.com'];
const PHISHING_PATTERNS = [/free.*nitro/i, /steam.*gift/i, /claim.*prize/i, /verify.*account.*discord/i];
const ZALGO_REGEX = /[\u0300-\u036f\u0489\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/g;

class AutoModService {
  async check(message) {
    if (!message.guild || message.author.bot) return;
    const settings = ensureGuild(message.guild.id);
    if (!settings?.automod_enabled) return;

    // Check exemptions
    const exemptions = db.prepare('SELECT * FROM automod_exemptions WHERE guild_id = ?').all(message.guild.id);
    for (const ex of exemptions) {
      if (ex.target_type === 'user' && ex.target_id === message.author.id) return;
      if (ex.target_type === 'channel' && ex.target_id === message.channel.id) return;
      if (ex.target_type === 'role' && message.member.roles.cache.has(ex.target_id)) return;
    }

    const content = message.content;

    // Scam link filter
    if (settings.scamfilter_enabled) {
      for (const domain of SCAM_DOMAINS) {
        if (content.toLowerCase().includes(domain)) {
          return this.trigger(message, settings, 'scam link detected');
        }
      }
    }

    // Phishing filter
    if (settings.phishing_enabled) {
      for (const pattern of PHISHING_PATTERNS) {
        if (pattern.test(content)) {
          return this.trigger(message, settings, 'phishing detected');
        }
      }
    }

    // Banned words
    if (settings.automod_banned_words) {
      const words = settings.automod_banned_words.split(',').map(w => w.trim().toLowerCase());
      const lower = content.toLowerCase();
      for (const word of words) {
        if (word && lower.includes(word)) {
          return this.trigger(message, settings, `banned word: ${word}`);
        }
      }
    }

    // Custom regex
    if (settings.automod_regex) {
      try {
        const regex = new RegExp(settings.automod_regex, 'i');
        if (regex.test(content)) return this.trigger(message, settings, 'regex match');
      } catch {}
    }

    // Invite links
    if (settings.automod_invites) {
      if (/discord\.gg\/\w+|discord\.com\/invite\/\w+/i.test(content)) {
        return this.trigger(message, settings, 'discord invite');
      }
    }

    // Links
    if (settings.automod_links) {
      const urlRegex = /https?:\/\/\S+/gi;
      const whitelist = settings.automod_link_whitelist ? settings.automod_link_whitelist.split(',').map(s => s.trim()) : [];
      const urls = content.match(urlRegex) || [];
      for (const url of urls) {
        const isWhitelisted = whitelist.some(w => url.includes(w));
        if (!isWhitelisted) return this.trigger(message, settings, 'link blocked');
      }
    }

    // Caps check
    if (settings.automod_caps_threshold && content.length > 10) {
      const caps = (content.match(/[A-Z]/g) || []).length;
      const pct = (caps / content.length) * 100;
      if (pct >= settings.automod_caps_threshold) {
        return this.trigger(message, settings, 'excessive caps');
      }
    }

    // Emoji check
    if (settings.automod_emoji_threshold) {
      const emojis = content.match(/\p{Emoji}/gu) || [];
      if (emojis.length >= settings.automod_emoji_threshold) {
        return this.trigger(message, settings, 'emoji spam');
      }
    }

    // Mention check
    if (settings.automod_mentions_threshold) {
      const mentions = message.mentions.users.size + message.mentions.roles.size;
      if (mentions >= settings.automod_mentions_threshold) {
        return this.trigger(message, settings, 'mention spam');
      }
    }

    // Zalgo
    if (settings.automod_zalgo) {
      const matches = content.match(ZALGO_REGEX) || [];
      if (matches.length > 5) return this.trigger(message, settings, 'zalgo text');
    }

    // Spam detection
    if (settings.automod_spam_threshold) {
      const count = trackMessage(message.author.id, message.channel.id);
      if (count >= settings.automod_spam_threshold) {
        return this.trigger(message, settings, 'spam');
      }
    }
  }

  async trigger(message, settings, reason) {
    try {
      // Delete message
      await message.delete().catch(() => {});

      const action = settings.automod_action || 'delete';

      if (action === 'warn' || action === 'mute' || action === 'kick' || action === 'ban') {
        const { createCase } = require('../database');
        const caseNum = createCase(message.guild.id, message.client.user.id, message.author.id, action, `[AutoMod] ${reason}`);

        if (action === 'warn') {
          db.prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason, case_number) VALUES (?,?,?,?,?)')
            .run(message.guild.id, message.author.id, message.client.user.id, `[AutoMod] ${reason}`, caseNum);
        } else if (action === 'mute') {
          const member = message.guild.members.cache.get(message.author.id);
          if (member) await member.timeout(5 * 60 * 1000, `[AutoMod] ${reason}`).catch(() => {});
        } else if (action === 'kick') {
          const member = message.guild.members.cache.get(message.author.id);
          if (member) await member.kick(`[AutoMod] ${reason}`).catch(() => {});
        } else if (action === 'ban') {
          await message.guild.members.ban(message.author.id, { reason: `[AutoMod] ${reason}` }).catch(() => {});
        }
      }

      // Notify user
      message.channel.send({ content: `${message.author} Your message was removed: **${reason}**` })
        .then(m => setTimeout(() => m.delete().catch(() => {}), 5000))
        .catch(() => {});

      // Log to automod channel
      if (settings.automod_log_channel) {
        const ch = message.guild.channels.cache.get(settings.automod_log_channel);
        if (ch) {
          const { EmbedBuilder } = require('discord.js');
          ch.send({
            embeds: [new EmbedBuilder()
              .setColor(0xED4245)
              .setTitle('🤖 AutoMod Action')
              .addFields(
                { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
                { name: 'Channel', value: `${message.channel}`, inline: true },
                { name: 'Reason', value: reason },
                { name: 'Content', value: message.content.slice(0, 1024) || '(empty)' },
              )
              .setTimestamp()]
          }).catch(() => {});
        }
      }
    } catch (e) {
      logger.error('AutoMod trigger error', e);
    }
  }
}

module.exports = new AutoModService();
