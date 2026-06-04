const { PermissionFlagsBits } = require('discord.js');
const embeds = require('./embeds');

function checkPerms(member, ...perms) {
  if (!member) return false;
  return perms.every(p => member.permissions.has(p));
}

function isOwner(userId) {
  return userId === process.env.OWNER_ID;
}

async function requirePerms(interaction, ...perms) {
  if (!interaction.memberPermissions) {
    await interaction.reply({ embeds: [embeds.error('Guild Only', 'This command can only be used in a server.')], ephemeral: true });
    return false;
  }
  for (const perm of perms) {
    if (!interaction.memberPermissions.has(perm)) {
      const permName = Object.keys(PermissionFlagsBits).find(k => PermissionFlagsBits[k] === perm) || 'Unknown';
      await interaction.reply({ embeds: [embeds.error('Missing Permissions', `You need **${permName}** to use this command.`)], ephemeral: true });
      return false;
    }
  }
  return true;
}

async function requireOwner(interaction) {
  if (!isOwner(interaction.user.id)) {
    await interaction.reply({ embeds: [embeds.error('Owner Only', 'This command is restricted to the bot owner.')], ephemeral: true });
    return false;
  }
  return true;
}

async function requireGuild(interaction) {
  if (!interaction.guild) {
    await interaction.reply({ embeds: [embeds.error('Guild Only', 'This command can only be used in a server.')], ephemeral: true });
    return false;
  }
  return true;
}

function canModerate(moderator, target) {
  if (!moderator || !target) return false;
  if (target.id === moderator.guild.ownerId) return false;
  if (moderator.id === moderator.guild.ownerId) return true;
  return moderator.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

// Prefix command permission check
function prefixRequirePerms(message, ...perms) {
  if (!message.member) return false;
  return perms.every(p => message.member.permissions.has(p));
}

module.exports = { checkPerms, isOwner, requirePerms, requireOwner, requireGuild, canModerate, prefixRequirePerms };
