const { db } = require('../../database');
const logger = require('../../utils/logger');

module.exports = {
  name: 'messageReactionAdd',
  async execute(reaction, user) {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch().catch(() => null);
    if (!reaction.message.guild) return;

    const emoji = reaction.emoji.id ? `<:${reaction.emoji.name}:${reaction.emoji.id}>` : reaction.emoji.name;
    const rrs = db.prepare('SELECT * FROM reaction_roles WHERE message_id = ? AND emoji = ?').all(reaction.message.id, emoji);
    if (!rrs.length) return;

    const guild = reaction.message.guild;
    const member = await guild.members.fetch(user.id).catch(() => null);
    if (!member) return;

    for (const rr of rrs) {
      try {
        const role = guild.roles.cache.get(rr.role_id);
        if (!role) continue;

        if (rr.mode === 'unique') {
          // Remove other reaction role roles from this message
          const otherRrs = db.prepare('SELECT * FROM reaction_roles WHERE message_id = ?').all(reaction.message.id);
          for (const other of otherRrs) {
            if (other.id !== rr.id) await member.roles.remove(other.role_id).catch(() => {});
          }
        }

        if (rr.mode === 'reverse') {
          await member.roles.remove(role).catch(() => {});
        } else if (rr.mode === 'verify') {
          await member.roles.add(role).catch(() => {});
          // Remove reaction
          await reaction.users.remove(user.id).catch(() => {});
        } else {
          await member.roles.add(role).catch(() => {});
        }
      } catch (e) {
        logger.error('Reaction role add error', e);
      }
    }
  },
};
