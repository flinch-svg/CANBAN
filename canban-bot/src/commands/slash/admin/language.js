const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('language')
    .setDescription('Set the bot language for this server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o => o.setName('lang').setDescription('Language').setRequired(true).addChoices(
      { name: 'English', value: 'en' }, { name: 'Spanish', value: 'es' }, { name: 'French', value: 'fr' }, { name: 'German', value: 'de' }, { name: 'Russian', value: 'ru' }
    )),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const lang = interaction.options.getString('lang');
    updateGuild(interaction.guild.id, 'language', lang);
    invalidateGuild(interaction.guild.id);
    await interaction.reply({ embeds: [embeds.success('Language Set', `Server language changed to **${lang}**.`)] });
  },
};
