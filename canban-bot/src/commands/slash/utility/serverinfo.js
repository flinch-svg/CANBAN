const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('serverinfo').setDescription('View detailed server information'),
  guildOnly: true,
  async execute(interaction) {
    const g = interaction.guild;
    await g.fetch();
    const owner = await g.fetchOwner();
    const bots = g.members.cache.filter(m => m.user.bot).size;
    const humans = g.memberCount - bots;
    const textChannels = g.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = g.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = g.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;

    const verMap = { NONE: 'None', LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', VERY_HIGH: 'Highest' };

    const e = new EmbedBuilder()
      .setColor(config.colors.info)
      .setTitle(`🏠 ${g.name}`)
      .setThumbnail(g.iconURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID', value: g.id, inline: true },
        { name: '👑 Owner', value: `${owner.user.tag}`, inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:F>`, inline: true },
        { name: '👥 Members', value: `${g.memberCount} total (${humans} humans, ${bots} bots)`, inline: true },
        { name: '🚀 Boosts', value: `${g.premiumSubscriptionCount || 0} (Tier ${g.premiumTier})`, inline: true },
        { name: '🔒 Verification', value: verMap[g.verificationLevel] || g.verificationLevel, inline: true },
        { name: '📺 Channels', value: `${textChannels} text, ${voiceChannels} voice, ${categories} categories`, inline: true },
        { name: '🎭 Roles', value: `${g.roles.cache.size}`, inline: true },
        { name: '😀 Emojis', value: `${g.emojis.cache.size}`, inline: true },
      )
      .setImage(g.bannerURL({ size: 1024 }) || null)
      .setTimestamp();

    if (g.features.length) e.addFields({ name: '✨ Features', value: g.features.map(f => f.replace(/_/g, ' ')).join(', ').slice(0, 1024) });

    await interaction.reply({ embeds: [e] });
  },
};
