const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const embeds = require('./embeds');

async function confirm(interaction, message, opts = {}) {
  const id = `conf_${interaction.id}`;
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`${id}_yes`).setLabel(opts.yesLabel || 'Confirm').setStyle(ButtonStyle.Danger).setEmoji('✅'),
    new ButtonBuilder().setCustomId(`${id}_no`).setLabel(opts.noLabel || 'Cancel').setStyle(ButtonStyle.Secondary).setEmoji('❌'),
  );

  const reply = interaction.replied || interaction.deferred
    ? await interaction.editReply({ embeds: [embeds.warning('Confirmation', message)], components: [row] })
    : await interaction.reply({ embeds: [embeds.warning('Confirmation', message)], components: [row], fetchReply: true });

  return new Promise(resolve => {
    const collector = reply.createMessageComponentCollector({
      filter: i => i.user.id === interaction.user.id && i.customId.startsWith(id),
      time: opts.timeout || 30000,
      max: 1,
    });
    collector.on('collect', async i => {
      const confirmed = i.customId.endsWith('_yes');
      await i.update({ components: [] });
      resolve(confirmed);
    });
    collector.on('end', (_, reason) => {
      if (reason === 'time') {
        reply.edit({ components: [] }).catch(() => {});
        resolve(false);
      }
    });
  });
}

module.exports = { confirm };
