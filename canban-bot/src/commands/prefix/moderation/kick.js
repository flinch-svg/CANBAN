const { PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'kick',
  description: 'Kick a member',
  usage: 'kick <@user> [reason]',
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(message, args) {
    const target = message.mentions.members.first() || (args[0] && await message.guild.members.fetch(args[0]).catch(() => null));
    if (!target) return message.reply({ embeds: [embeds.error('Not Found', 'Member not found.')] });
    const reason = args.slice(1).join(' ') || 'No reason provided';
    if (!canModerate(message.member, target)) return message.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot kick this member.')] });
    await target.kick(reason);
    const caseNum = caseService.createCase(message.guild.id, message.author.id, target.id, 'kick', reason);
    message.reply({ embeds: [embeds.mod('kick', target.user, message.author, reason, caseNum)] });
  },
};
