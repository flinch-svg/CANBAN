const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember) {
    if (!oldMember.guild) return;

    // Nickname change
    if (oldMember.nickname !== newMember.nickname) {
      loggingService.log(oldMember.guild, 'member_update', {
        color: 0xFEE75C,
        title: '✏️ Nickname Changed',
        fields: [
          { name: 'Member', value: `${newMember.user.tag}`, inline: true },
          { name: 'Before', value: oldMember.nickname || '(none)', inline: true },
          { name: 'After', value: newMember.nickname || '(none)', inline: true },
        ],
      }).catch(() => {});
    }

    // Role change
    const addedRoles = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
    const removedRoles = oldMember.roles.cache.filter(r => !newMember.roles.cache.has(r.id));
    if (addedRoles.size || removedRoles.size) {
      const fields = [];
      if (addedRoles.size) fields.push({ name: 'Roles Added', value: addedRoles.map(r => r.name).join(', ') });
      if (removedRoles.size) fields.push({ name: 'Roles Removed', value: removedRoles.map(r => r.name).join(', ') });
      loggingService.log(oldMember.guild, 'member_update', {
        color: 0x5865F2,
        title: '🎭 Member Roles Updated',
        fields: [{ name: 'Member', value: `${newMember.user.tag}`, inline: true }, ...fields],
      }).catch(() => {});
    }
  },
};
