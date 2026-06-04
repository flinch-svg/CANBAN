const { SlashCommandBuilder } = require('discord.js');
const { db } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('blacklist')
    .setDescription('Manage bot blacklists')
    .addSubcommand(s => s.setName('guild').setDescription('Blacklist a guild')
      .addStringOption(o => o.setName('id').setDescription('Guild ID').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)))
    .addSubcommand(s => s.setName('user').setDescription('Blacklist a user')
      .addStringOption(o => o.setName('id').setDescription('User ID').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)))
    .addSubcommand(s => s.setName('whitelist').setDescription('Remove from blacklist')
      .addStringOption(o => o.setName('type').setDescription('guild or user').setRequired(true).addChoices({ name: 'Guild', value: 'guild' }, { name: 'User', value: 'user' }))
      .addStringOption(o => o.setName('id').setDescription('ID to whitelist').setRequired(true))),
  ownerOnly: true,
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'guild' || sub === 'user') {
      const id = interaction.options.getString('id');
      const reason = interaction.options.getString('reason') || 'No reason';
      db.prepare('INSERT OR IGNORE INTO blacklists (type, target_id, reason) VALUES (?,?,?)').run(sub, id, reason);
      return interaction.reply({ embeds: [embeds.success('Blacklisted', `${sub} \`${id}\` has been blacklisted.`)], ephemeral: true });
    }
    if (sub === 'whitelist') {
      const type = interaction.options.getString('type');
      const id = interaction.options.getString('id');
      db.prepare('DELETE FROM blacklists WHERE type = ? AND target_id = ?').run(type, id);
      return interaction.reply({ embeds: [embeds.success('Whitelisted', `${type} \`${id}\` removed from blacklist.`)], ephemeral: true });
    }
  },
};
