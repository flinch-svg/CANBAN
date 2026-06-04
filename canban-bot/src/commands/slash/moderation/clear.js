const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Delete messages in bulk')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(o => o.setName('amount').setDescription('Number of messages (1-1000)').setRequired(true).setMinValue(1).setMaxValue(1000))
    .addUserOption(o => o.setName('user').setDescription('Filter by user').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageMessages],
  cooldown: 'mod',
  async execute(interaction) {
    let amount = interaction.options.getInteger('amount');
    const filterUser = interaction.options.getUser('user');
    await interaction.deferReply({ ephemeral: true });

    let deleted = 0;
    const remaining = amount;
    const limit = Math.min(remaining, 100);

    // Bulk delete in chunks (max 100 per batch, max 14 days old)
    let messages = await interaction.channel.messages.fetch({ limit });
    if (filterUser) messages = messages.filter(m => m.author.id === filterUser.id);
    const toDelete = [...messages.values()].slice(0, amount);

    // Only bulk delete messages < 14 days old
    const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const fresh = toDelete.filter(m => m.createdTimestamp > cutoff);
    const stale = toDelete.filter(m => m.createdTimestamp <= cutoff);

    if (fresh.length > 1) {
      const result = await interaction.channel.bulkDelete(fresh, true).catch(() => null);
      deleted += result?.size || 0;
    } else if (fresh.length === 1) {
      await fresh[0].delete().catch(() => {});
      deleted++;
    }

    // Delete stale one by one
    for (const msg of stale) {
      await msg.delete().catch(() => {});
      deleted++;
    }

    await interaction.editReply({ embeds: [embeds.success('Messages Deleted', `Deleted **${deleted}** message${deleted !== 1 ? 's' : ''}${filterUser ? ` from ${filterUser.tag}` : ''}.`)] });
  },
};
