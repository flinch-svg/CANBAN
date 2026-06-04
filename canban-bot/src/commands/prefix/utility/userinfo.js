const { EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  name: 'userinfo',
  description: 'Get info about a user',
  aliases: ['ui', 'whois'],
  usage: 'userinfo [@user]',
  guildOnly: true,
  async execute(message, args) {
    const user = message.mentions.users.first() || (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : message.author);
    if (!user) return message.reply('User not found.');
    const member = message.guild.members.cache.get(user.id);
    const e = new EmbedBuilder().setColor(config.colors.info)
      .setTitle(user.tag)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: user.id, inline: true },
        { name: 'Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: 'Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        ...(member ? [{ name: 'Joined', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true }, { name: 'Top Role', value: `${member.roles.highest}`, inline: true }] : []),
      );
    message.reply({ embeds: [e] });
  },
};
