const { PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'ban',
  description: 'Ban a user',
  usage: 'ban <@user|id> [reason]',
  guildOnly: true,
  userPerms: [PermissionFlagsBits.BanMembers],
  async execute(message, args) {
    const target = message.mentions.users.first() || (args[0] && await message.client.users.fetch(args[0]).catch(() => null));
    if (!target) return message.reply({ embeds: [embeds.error('Not Found', 'User not found.')] });
    const reason = args.slice(1).join(' ') || 'No reason provided';
    const member = message.guild.members.cache.get(target.id);
    if (member && !canModerate(message.member, member)) return message.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot ban this member.')] });
    await message.guild.members.ban(target.id, { reason });
    const caseNum = caseService.createCase(message.guild.id, message.author.id, target.id, 'ban', reason);
    message.reply({ embeds: [embeds.mod('ban', target, message.author, reason, caseNum)] });
  },
};
