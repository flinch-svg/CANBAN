const { SlashCommandBuilder } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rep')
    .setDescription('Give someone a reputation point')
    .addUserOption(o => o.setName('user').setDescription('User to rep').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason (optional)').setRequired(false)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't rep yourself.")], ephemeral: true });
    if (target.bot) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't rep a bot.")], ephemeral: true });

    const giver = ensureUser(interaction.user.id);
    const now = Math.floor(Date.now() / 1000);
    const cooldown = 24 * 60 * 60;
    if (giver.last_rep && now - giver.last_rep < cooldown) {
      const next = giver.last_rep + cooldown;
      return interaction.reply({ embeds: [embeds.error('On Cooldown', `You can give rep again <t:${next}:R>.`)], ephemeral: true });
    }

    ensureUser(target.id);
    db.prepare('UPDATE users SET reputation = reputation + 1 WHERE id = ?').run(target.id);
    db.prepare('UPDATE users SET last_rep = ? WHERE id = ?').run(now, interaction.user.id);
    const updated = db.prepare('SELECT reputation FROM users WHERE id = ?').get(target.id);

    const reason = interaction.options.getString('reason');
    await interaction.reply({ embeds: [embeds.success('⭐ Reputation', `You gave a reputation point to ${target.tag}!\nThey now have **${updated.reputation}** rep.${reason ? `\nReason: ${reason}` : ''}`)] });
  },
};
