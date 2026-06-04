const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { db, ensureUser } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('marry')
    .setDescription('Propose marriage to someone')
    .addUserOption(o => o.setName('user').setDescription('User to propose to').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't marry yourself!")], ephemeral: true });
    if (target.bot) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't marry a bot!")], ephemeral: true });

    const proposer = ensureUser(interaction.user.id);
    const proposed = ensureUser(target.id);
    if (proposer.married_to) return interaction.reply({ embeds: [embeds.error('Already Married', `You are already married to <@${proposer.married_to}>!`)], ephemeral: true });
    if (proposed.married_to) return interaction.reply({ embeds: [embeds.error('Already Married', `${target.tag} is already married!`)], ephemeral: true });

    const propId = `marry_${interaction.id}`;
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`${propId}_yes`).setLabel('Accept 💍').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`${propId}_no`).setLabel('Decline 💔').setStyle(ButtonStyle.Danger),
    );
    const msg = await interaction.reply({ content: `${target} 💍 ${interaction.user.tag} has proposed to you!`, components: [row], fetchReply: true });

    const handler = async (btn) => {
      if (!btn.customId.startsWith(propId) || btn.user.id !== target.id) return btn.reply({ content: "This isn't for you!", ephemeral: true });
      if (btn.customId.endsWith('_yes')) {
        db.prepare('UPDATE users SET married_to = ?, married_at = ? WHERE id = ?').run(target.id, Math.floor(Date.now() / 1000), interaction.user.id);
        db.prepare('UPDATE users SET married_to = ?, married_at = ? WHERE id = ?').run(interaction.user.id, Math.floor(Date.now() / 1000), target.id);
        btn.update({ embeds: [embeds.success('💍 Married!', `${interaction.user.tag} and ${target.tag} are now married! 🎉`)], components: [] });
      } else {
        btn.update({ embeds: [embeds.error('💔 Rejected', `${target.tag} declined the proposal.`)], components: [] });
      }
    };

    interaction.client.buttonHandler.register(propId, handler);
    setTimeout(() => msg.edit({ components: [] }).catch(() => {}), 60000);
  },
};
