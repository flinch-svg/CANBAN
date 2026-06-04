const { inviteCache } = require('../../cache');

module.exports = {
  name: 'inviteCreate',
  async execute(invite) {
    if (!invite.guild) return;
    const cache = inviteCache.get(invite.guild.id) || new Map();
    cache.set(invite.code, invite.uses || 0);
    inviteCache.set(invite.guild.id, cache);
  },
};
