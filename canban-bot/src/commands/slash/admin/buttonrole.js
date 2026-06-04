const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { db } = require('../../../database');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('buttonrole')
    .setDescription('Create a button role selector')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addChannelOption(o => o.setName('channel').setDescription('Channel to send in').setRequired(true))
    .addStringOption(o => o.setName('title').setDescription('Embed title').setRequired(true))
    .addStringOption(o => o.setName('description').setDescription('Embed description').setRequired(true))
    .addStringOption(o => o.setName('roles').setDescription('role:label pairs, e.g. 123|Red,456|Blue').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageRoles],
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    const title = interaction.options.getString('title');
    const description = interaction.options.getString('description');
    const rolesStr = interaction.options.getString('roles');

    const rolePairs = rolesStr.split(',').map(r => r.trim().split('|'));
    if (!rolePairs.length || rolePairs.some(p => p.length < 2)) {
      return interaction.reply({ embeds: [embeds.error('Invalid Format', 'Use `roleId|Label,roleId2|Label2` format.')], ephemeral: true });
    }

    const buttons = rolePairs.slice(0, 5).map(([roleId, label]) =>
      new ButtonBuilder().setCustomId(`buttonrole_${roleId}`).setLabel(label.slice(0, 80)).setStyle(ButtonStyle.Primary)
    );
    const row = new ActionRowBuilder().addComponents(buttons);
    const embed = new EmbedBuilder().setColor(config.colors.info).setTitle(title).setDescription(description);
    const msg = await channel.send({ embeds: [embed], components: [row] });

    for (const [roleId, label] of rolePairs.slice(0, 5)) {
      db.prepare('INSERT INTO button_roles (guild_id, message_id, channel_id, custom_id, label, role_id) VALUES (?,?,?,?,?,?)')
        .run(interaction.guild.id, msg.id, channel.id, `buttonrole_${roleId}`, label, roleId);
    }

    await interaction.reply({ embeds: [embeds.success('Button Role Created', `Sent to ${channel}`)], ephemeral: true });
  },
};
