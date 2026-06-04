const { PermissionFlagsBits } = require('discord.js');
const { updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const { isValidPrefix } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'setprefix',
  description: 'Change the bot prefix',
  usage: 'setprefix <prefix>',
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(message, args) {
    const prefix = args[0];
    if (!prefix || !isValidPrefix(prefix)) return message.reply({ embeds: [embeds.error('Invalid', 'Prefix must be 1-5 chars, no spaces.')] });
    updateGuild(message.guild.id, 'prefix', prefix);
    invalidateGuild(message.guild.id);
    message.reply({ embeds: [embeds.success('Prefix Set', `Server prefix is now: \`${prefix}\``)] });
  },
};
