const { ContextMenuCommandBuilder, ApplicationCommandType, PermissionFlagsBits } = require('discord.js');
const embeds = require('../utils/embeds');
const { createCase } = require('../database');
const logger = require('../utils/logger');

const contextMenuCommands = [
  new ContextMenuCommandBuilder().setName('Warn User').setType(ApplicationCommandType.User),
  new ContextMenuCommandBuilder().setName('Kick User').setType(ApplicationCommandType.User).setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  new ContextMenuCommandBuilder().setName('Ban User').setType(ApplicationCommandType.User).setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  new ContextMenuCommandBuilder().setName('View Warns').setType(ApplicationCommandType.User),
  new ContextMenuCommandBuilder().setName('Add Note').setType(ApplicationCommandType.User).setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  new ContextMenuCommandBuilder().setName('Report Message').setType(ApplicationCommandType.Message),
  new ContextMenuCommandBuilder().setName('Quote Message').setType(ApplicationCommandType.Message),
  new ContextMenuCommandBuilder().setName('Delete Message').setType(ApplicationCommandType.Message).setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
];

function getCommands() {
  return contextMenuCommands.map(c => c.toJSON());
}

async function handle(interaction, client) {
  if (!interaction.isContextMenuCommand()) return;

  try {
    switch (interaction.commandName) {
      case 'Warn User': {
        if (!interaction.guild) return interaction.reply({ embeds: [embeds.error('Guild Only', 'This can only be used in a server.')], ephemeral: true });
        if (!interaction.memberPermissions.has(PermissionFlagsBits.KickMembers)) return interaction.reply({ embeds: [embeds.error('No Permission', 'You need Kick Members.')], ephemeral: true });
        const target = interaction.targetUser;
        const caseNum = createCase(interaction.guild.id, interaction.user.id, target.id, 'warn', 'Context menu warn');
        const { db } = require('../database');
        db.prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason, case_number) VALUES (?,?,?,?,?)')
          .run(interaction.guild.id, target.id, interaction.user.id, 'Context menu warn', caseNum);
        return interaction.reply({ embeds: [embeds.success('Warning Issued', `Warned ${target.tag} (Case #${caseNum})`)], ephemeral: true });
      }
      case 'Kick User': {
        if (!interaction.guild) return interaction.reply({ embeds: [embeds.error('Guild Only', '')], ephemeral: true });
        const target = await interaction.guild.members.fetch(interaction.targetId).catch(() => null);
        if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
        await target.kick('Context menu kick');
        const caseNum = createCase(interaction.guild.id, interaction.user.id, target.id, 'kick', 'Context menu kick');
        return interaction.reply({ embeds: [embeds.success('Kicked', `Kicked ${target.user.tag} (Case #${caseNum})`)], ephemeral: true });
      }
      case 'Ban User': {
        if (!interaction.guild) return interaction.reply({ embeds: [embeds.error('Guild Only', '')], ephemeral: true });
        await interaction.guild.members.ban(interaction.targetId, { reason: 'Context menu ban' });
        const caseNum = createCase(interaction.guild.id, interaction.user.id, interaction.targetId, 'ban', 'Context menu ban');
        return interaction.reply({ embeds: [embeds.success('Banned', `Banned user (Case #${caseNum})`)], ephemeral: true });
      }
      case 'View Warns': {
        if (!interaction.guild) return interaction.reply({ embeds: [embeds.error('Guild Only', '')], ephemeral: true });
        const { db } = require('../database');
        const warns = db.prepare('SELECT * FROM warnings WHERE guild_id = ? AND user_id = ?').all(interaction.guild.id, interaction.targetId);
        if (!warns.length) return interaction.reply({ embeds: [embeds.info('No Warnings', `${interaction.targetUser.tag} has no warnings.`)], ephemeral: true });
        const list = warns.map((w, i) => `**${i + 1}.** ${w.reason} — <t:${w.created_at}:R>`).join('\n');
        return interaction.reply({ embeds: [embeds.info(`Warnings for ${interaction.targetUser.tag}`, list)], ephemeral: true });
      }
      case 'Add Note': {
        if (!interaction.guild) return interaction.reply({ embeds: [embeds.error('Guild Only', '')], ephemeral: true });
        const { noteModal } = require('../utils/modals');
        return interaction.showModal(noteModal(`note_ctx_${interaction.targetId}`));
      }
      case 'Report Message': {
        const msg = interaction.targetMessage;
        const { ensureGuild } = require('../database');
        if (interaction.guild) {
          const guild = ensureGuild(interaction.guild.id);
          if (guild?.log_channel) {
            const ch = interaction.guild.channels.cache.get(guild.log_channel);
            if (ch) ch.send({ embeds: [embeds.warning('Message Reported', `**Reporter:** ${interaction.user.tag}\n**Author:** ${msg.author.tag}\n**Content:** ${msg.content || '(no text)'}\n**Link:** ${msg.url}`)] });
          }
        }
        return interaction.reply({ embeds: [embeds.success('Reported', 'The message has been reported to the moderators.')], ephemeral: true });
      }
      case 'Quote Message': {
        const msg = interaction.targetMessage;
        const embed = embeds.info(null, `> ${msg.content || '(no text)'}`)
          .setAuthor({ name: msg.author.tag, iconURL: msg.author.displayAvatarURL() })
          .setFooter({ text: `#${msg.channel.name}` })
          .setTimestamp(msg.createdAt);
        return interaction.reply({ embeds: [embed] });
      }
      case 'Delete Message': {
        const msg = interaction.targetMessage;
        await msg.delete().catch(() => null);
        return interaction.reply({ embeds: [embeds.success('Deleted', 'Message deleted.')], ephemeral: true });
      }
    }
  } catch (e) {
    logger.error(`Context menu error: ${interaction.commandName}`, e);
    interaction.replied || interaction.deferred
      ? interaction.editReply({ embeds: [embeds.error('Error', 'Something went wrong.')] }).catch(() => {})
      : interaction.reply({ embeds: [embeds.error('Error', 'Something went wrong.')], ephemeral: true }).catch(() => {});
  }
}

module.exports = { getCommands, handle };
