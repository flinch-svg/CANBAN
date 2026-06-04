const { PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'warn',
  description: 'Warn a member',
  usage: 'warn <@user> [reason]',
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(message, args) {
    const target = message.mentions.users.first() || (args[0] && await message.client.users.fetch(args[0]).catch(() => null));
    if (!target) return message.reply({ embeds: [embeds.error('Not Found', 'User not found.')] });
    const reason = args.slice(1).join(' ') || 'No reason provided';
    const caseNum = caseService.createCase(message.guild.id, message.author.id, target.id, 'warn', reason);
    caseService.addWarning(message.guild.id, target.id, message.author.id, reason, caseNum);
    message.reply({ embeds: [embeds.mod('warn', target, message.author, reason, caseNum)] });
    const member = message.guild.members.cache.get(target.id);
    if (member) member.send(`You received a warning in **${message.guild.name}**.\nReason: ${reason}`).catch(() => {});
  },
};
