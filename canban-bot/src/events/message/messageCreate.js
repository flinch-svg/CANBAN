const autoModService = require('../../services/AutoModService');
const stickyService = require('../../services/StickyService');
const { db, ensureGuild, ensureUser } = require('../../database');
const logger = require('../../utils/logger');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;

    // AFK mention check
    if (message.mentions.users.size > 0) {
      for (const [, user] of message.mentions.users) {
        const userData = db.prepare('SELECT afk, afk_reason, afk_since FROM users WHERE id = ?').get(user.id);
        if (userData?.afk) {
          const since = userData.afk_since ? `<t:${userData.afk_since}:R>` : 'a while ago';
          message.reply({ content: `${user.tag} is AFK since ${since}: ${userData.afk_reason || 'no reason'}` }).catch(() => {});
        }
      }
    }

    // Clear AFK if user sends a message
    const userAfk = db.prepare('SELECT afk FROM users WHERE id = ?').get(message.author.id);
    if (userAfk?.afk) {
      db.prepare('UPDATE users SET afk = 0, afk_reason = NULL, afk_since = NULL WHERE id = ?').run(message.author.id);
      message.reply({ content: '✅ Welcome back! Your AFK status has been removed.', ephemeral: false })
        .then(m => setTimeout(() => m.delete().catch(() => {}), 5000))
        .catch(() => {});
    }

    // Custom commands (guild only)
    if (message.guild) {
      const guildData = ensureGuild(message.guild.id);
      if (guildData?.custom_commands) {
        const customs = JSON.parse(guildData.custom_commands);
        const lower = message.content.toLowerCase().trim();
        for (const [trigger, response] of Object.entries(customs)) {
          if (lower === trigger.toLowerCase() || lower.startsWith(trigger.toLowerCase() + ' ')) {
            await message.channel.send(typeof response === 'object' ? { embeds: [response] } : response).catch(() => {});
            return;
          }
        }
      }

      // AutoMod check
      await autoModService.check(message).catch(e => logger.error('AutoMod error', e));

      // Sticky messages
      await stickyService.handle(message).catch(() => {});
    }

    // Handle prefix commands
    await client.commandHandler.handle(message);
  },
};
