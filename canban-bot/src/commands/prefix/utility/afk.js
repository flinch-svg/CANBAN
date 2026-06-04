const { db, ensureUser } = require('../../../database');

module.exports = {
  name: 'afk',
  description: 'Set AFK status',
  usage: 'afk [reason]',
  async execute(message, args) {
    const reason = args.join(' ') || 'AFK';
    ensureUser(message.author.id);
    db.prepare('UPDATE users SET afk = 1, afk_reason = ?, afk_since = ? WHERE id = ?').run(reason, Math.floor(Date.now() / 1000), message.author.id);
    message.reply(`✅ You are now AFK: **${reason}**`);
  },
};
