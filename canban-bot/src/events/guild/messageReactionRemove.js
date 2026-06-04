const { db } = require('../../database');
const logger = require('../../utils/logger');

module.exports = {
  name: 'messageReactionRemove',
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
        if (rr.mode === 'reverse') {
          await member.roles.add(rr.role_id).catch(() => {});
        } else if (rr.mode !== 'verify') {
          await member.roles.remove(rr.role_id).catch(() => {});
        }
      } catch (e) {
        logger.error('Reaction role remove error', e);
      }
    }
  },
};
