const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ensureGuild, updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure AutoMod settings')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('status').setDescription('View AutoMod status'))
    .addSubcommand(s => s.setName('toggle').setDescription('Enable/disable AutoMod')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' })))
    .addSubcommand(s => s.setName('spam').setDescription('Set spam threshold')
      .addIntegerOption(o => o.setName('threshold').setDescription('Messages before trigger').setRequired(true).setMinValue(2).setMaxValue(20))
      .addIntegerOption(o => o.setName('seconds').setDescription('Time window in seconds').setRequired(true).setMinValue(1).setMaxValue(30)))
    .addSubcommand(s => s.setName('caps').setDescription('Set caps percentage threshold')
      .addIntegerOption(o => o.setName('percentage').setDescription('% caps to trigger (0 to disable)').setRequired(true).setMinValue(0).setMaxValue(100)))
    .addSubcommand(s => s.setName('invites').setDescription('Toggle invite link blocking')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' })))
    .addSubcommand(s => s.setName('links').setDescription('Toggle link blocking')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' })))
    .addSubcommand(s => s.setName('mentions').setDescription('Set mention threshold')
      .addIntegerOption(o => o.setName('threshold').setDescription('Max mentions').setRequired(true).setMinValue(1).setMaxValue(20)))
    .addSubcommand(s => s.setName('words').setDescription('Set banned words (comma-separated)')
      .addStringOption(o => o.setName('words').setDescription('Comma-separated words').setRequired(true)))
    .addSubcommand(s => s.setName('action').setDescription('Set action for AutoMod violations')
      .addStringOption(o => o.setName('action').setDescription('Action to take').setRequired(true).addChoices(
        { name: 'Delete', value: 'delete' }, { name: 'Warn', value: 'warn' }, { name: 'Mute', value: 'mute' }, { name: 'Kick', value: 'kick' }, { name: 'Ban', value: 'ban' }
      )))
    .addSubcommand(s => s.setName('log').setDescription('Set AutoMod log channel')
      .addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(false)))
    .addSubcommand(s => s.setName('zalgo').setDescription('Toggle Zalgo text detection')
      .addStringOption(o => o.setName('state').setDescription('on/off').setRequired(true).addChoices({ name: 'On', value: 'on' }, { name: 'Off', value: 'off' }))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'status') {
      const g = ensureGuild(guildId);
      return interaction.reply({
        embeds: [embeds.info('🤖 AutoMod Status', null, [
          { name: 'Enabled', value: g.automod_enabled ? '✅' : '❌', inline: true },
          { name: 'Action', value: g.automod_action || 'delete', inline: true },
          { name: 'Spam Threshold', value: `${g.automod_spam_threshold} msgs / ${g.automod_spam_seconds}s`, inline: true },
          { name: 'Caps %', value: `${g.automod_caps_threshold}%`, inline: true },
          { name: 'Block Invites', value: g.automod_invites ? '✅' : '❌', inline: true },
          { name: 'Block Links', value: g.automod_links ? '✅' : '❌', inline: true },
          { name: 'Mention Limit', value: `${g.automod_mentions_threshold}`, inline: true },
          { name: 'Zalgo', value: g.automod_zalgo ? '✅' : '❌', inline: true },
          { name: 'Banned Words', value: g.automod_banned_words ? `${g.automod_banned_words.split(',').length} words` : 'None', inline: true },
        ])]
      });
    }

    const updates = {
      toggle: () => updateGuild(guildId, 'automod_enabled', interaction.options.getString('state') === 'on' ? 1 : 0),
      spam: () => { updateGuild(guildId, 'automod_spam_threshold', interaction.options.getInteger('threshold')); updateGuild(guildId, 'automod_spam_seconds', interaction.options.getInteger('seconds')); },
      caps: () => updateGuild(guildId, 'automod_caps_threshold', interaction.options.getInteger('percentage')),
      invites: () => updateGuild(guildId, 'automod_invites', interaction.options.getString('state') === 'on' ? 1 : 0),
      links: () => updateGuild(guildId, 'automod_links', interaction.options.getString('state') === 'on' ? 1 : 0),
      mentions: () => updateGuild(guildId, 'automod_mentions_threshold', interaction.options.getInteger('threshold')),
      words: () => updateGuild(guildId, 'automod_banned_words', interaction.options.getString('words')),
      action: () => updateGuild(guildId, 'automod_action', interaction.options.getString('action')),
      log: () => updateGuild(guildId, 'automod_log_channel', interaction.options.getChannel('channel')?.id || null),
      zalgo: () => updateGuild(guildId, 'automod_zalgo', interaction.options.getString('state') === 'on' ? 1 : 0),
    };

    if (updates[sub]) updates[sub]();
    invalidateGuild(guildId);
    await interaction.reply({ embeds: [embeds.success('AutoMod Updated', `AutoMod \`${sub}\` setting has been updated.`)] });
  },
};
