const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verification')
    .setDescription('Set the verification level for the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o => o.setName('level').setDescription('Verification level').setRequired(true).addChoices(
      { name: 'None', value: 'none' }, { name: 'Low', value: 'low' }, { name: 'Medium', value: 'medium' }, { name: 'High', value: 'high' }, { name: 'CAPTCHA', value: 'captcha' }
    )),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const level = interaction.options.getString('level');
    updateGuild(interaction.guild.id, 'verification_level', level);
    invalidateGuild(interaction.guild.id);
    await interaction.reply({ embeds: [embeds.success('Verification Level', `Verification level set to **${level}**.`)] });
  },
};
