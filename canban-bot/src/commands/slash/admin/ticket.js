const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const ticketService = require('../../../services/TicketService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket management commands')
    .addSubcommand(s => s.setName('create').setDescription('Open a new support ticket')
      .addStringOption(o => o.setName('reason').setDescription('Reason for ticket').setRequired(false)))
    .addSubcommand(s => s.setName('close').setDescription('Close the current ticket')
      .addStringOption(o => o.setName('reason').setDescription('Close reason').setRequired(false)))
    .addSubcommand(s => s.setName('claim').setDescription('Claim this ticket'))
    .addSubcommand(s => s.setName('add').setDescription('Add a user to the ticket')
      .addUserOption(o => o.setName('user').setDescription('User to add').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a user from the ticket')
      .addUserOption(o => o.setName('user').setDescription('User to remove').setRequired(true)))
    .addSubcommand(s => s.setName('rename').setDescription('Rename the ticket channel')
      .addStringOption(o => o.setName('name').setDescription('New name').setRequired(true)))
    .addSubcommand(s => s.setName('transcript').setDescription('Generate a ticket transcript')),
  guildOnly: true,
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'create') {
      const reason = interaction.options.getString('reason') || 'No reason provided';
      const result = await ticketService.create(interaction.guild, interaction.user, reason);
      if (!result.success) return interaction.reply({ embeds: [embeds.error('Ticket Error', result.reason)], ephemeral: true });
      return interaction.reply({ embeds: [embeds.success('Ticket Created', `Your ticket has been created: ${result.channel}`)], ephemeral: true });
    }

    if (sub === 'close') {
      const { db } = require('../../../database');
      const ticket = db.prepare('SELECT * FROM tickets WHERE guild_id = ? AND channel_id = ? AND closed_at IS NULL').get(interaction.guild.id, interaction.channel.id);
      if (!ticket) return interaction.reply({ embeds: [embeds.error('Not a Ticket', 'This is not an active ticket channel.')], ephemeral: true });
      const reason = interaction.options.getString('reason') || 'Ticket closed';
      await interaction.reply({ embeds: [embeds.info('Closing Ticket', `Closing in 5 seconds... Reason: ${reason}`)] });
      await ticketService.close(interaction.guild, interaction.channel.id, interaction.user, reason);
      return;
    }

    if (sub === 'claim') {
      await ticketService.claim(interaction.guild, interaction.channel.id, interaction.user.id);
      return interaction.reply({ embeds: [embeds.success('Ticket Claimed', `${interaction.user.tag} has claimed this ticket.`)] });
    }

    if (sub === 'add') {
      const user = interaction.options.getMember('user');
      if (!user) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
      await interaction.channel.permissionOverwrites.edit(user, { ViewChannel: true, SendMessages: true });
      return interaction.reply({ embeds: [embeds.success('User Added', `${user.user.tag} has been added to the ticket.`)] });
    }

    if (sub === 'remove') {
      const user = interaction.options.getMember('user');
      if (!user) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
      await interaction.channel.permissionOverwrites.edit(user, { ViewChannel: false });
      return interaction.reply({ embeds: [embeds.success('User Removed', `${user.user.tag} has been removed from the ticket.`)] });
    }

    if (sub === 'rename') {
      const name = interaction.options.getString('name').toLowerCase().replace(/\s+/g, '-').slice(0, 100);
      await interaction.channel.setName(name);
      return interaction.reply({ embeds: [embeds.success('Renamed', `Ticket renamed to \`${name}\`.`)] });
    }

    if (sub === 'transcript') {
      const msgs = await interaction.channel.messages.fetch({ limit: 100 }).catch(() => null);
      if (!msgs) return interaction.reply({ embeds: [embeds.error('Error', 'Could not fetch messages.')], ephemeral: true });
      const sorted = [...msgs.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
      const text = sorted.map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '(embed)'}`).join('\n');
      const { AttachmentBuilder } = require('discord.js');
      const att = new AttachmentBuilder(Buffer.from(text), { name: 'transcript.txt' });
      return interaction.reply({ files: [att], embeds: [embeds.info('Transcript', `Transcript of ${msgs.size} messages.`)] });
    }
  },
};
