const { PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  name: 'clear',
  description: 'Delete messages in bulk',
  aliases: ['purge', 'prune'],
  usage: 'clear <amount> [@user]',
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageMessages],
  async execute(message, args) {
    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) return message.reply({ embeds: [embeds.error('Invalid', 'Provide a number between 1 and 100.')] });
    const filterUser = message.mentions.users.first();

    let messages = await message.channel.messages.fetch({ limit: amount + 1 });
    if (filterUser) messages = messages.filter(m => m.author.id === filterUser.id);
    else messages = [...messages.values()].slice(0, amount + 1);

    const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const toDelete = [...(Array.isArray(messages) ? messages : messages.values())].filter(m => m.createdTimestamp > cutoff && m.id !== message.id).slice(0, amount);
    const deleted = await message.channel.bulkDelete(toDelete, true).catch(() => null);
    await message.delete().catch(() => {});
    const reply = await message.channel.send({ embeds: [embeds.success('Purged', `Deleted **${deleted?.size || 0}** messages.`)] });
    setTimeout(() => reply.delete().catch(() => {}), 4000);
  },
};
