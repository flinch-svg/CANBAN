const { inviteCache } = require('../../cache');

module.exports = {
  name: 'inviteDelete',
  async execute(invite) {
    if (!invite.guild) return;
    const cache = inviteCache.get(invite.guild.id);
    if (cache) cache.delete(invite.code);
  },
};
