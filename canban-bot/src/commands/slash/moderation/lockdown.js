const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const embeds = require('../../../utils/embeds');
const { parse, formatLong } = require('../../../utils/timeParser');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lockdown')
    .setDescription('Lock all text channels in the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o => o.setName('duration').setDescription('Auto-unlock after (e.g. 30m)').setRequired(false))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  cooldown: 'mod',
  async execute(interaction) {
    await interaction.deferReply();
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'Server lockdown';
    const textChannels = interaction.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
    let locked = 0;
    for (const [, ch] of textChannels) {
      await ch.permissionOverwrites.edit(interaction.guild.id, { SendMessages: false }, { reason }).catch(() => {});
      locked++;
    }
    let content = `🔒 **Lockdown active** — ${locked} channels locked.\nReason: ${reason}`;
    if (durationStr) {
      const ms = parse(durationStr);
      if (ms) {
        content += `\nAuto-unlocking in ${formatLong(ms)}`;
        setTimeout(async () => {
          for (const [, ch] of textChannels) {
            await ch.permissionOverwrites.edit(interaction.guild.id, { SendMessages: null }).catch(() => {});
          }
          interaction.channel.send({ embeds: [embeds.success('Lockdown Lifted', 'All channels have been unlocked.')] }).catch(() => {});
        }, ms);
      }
    }
    await interaction.editReply({ embeds: [embeds.warning('Server Lockdown', content)] });
  },
};
