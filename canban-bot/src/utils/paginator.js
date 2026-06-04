const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { gameCache } = require('../cache');

async function paginate(interaction, pages, opts = {}) {
  if (!pages.length) return;
  if (pages.length === 1) {
    if (interaction.replied || interaction.deferred) return interaction.editReply({ embeds: [pages[0]] });
    return interaction.reply({ embeds: [pages[0]] });
  }

  let page = 0;
  const id = `pag_${interaction.id}_${Date.now()}`;

  const row = () => new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`${id}_first`).setEmoji('⏮️').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
    new ButtonBuilder().setCustomId(`${id}_prev`).setEmoji('◀️').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
    new ButtonBuilder().setCustomId(`${id}_next`).setEmoji('▶️').setStyle(ButtonStyle.Secondary).setDisabled(page === pages.length - 1),
    new ButtonBuilder().setCustomId(`${id}_last`).setEmoji('⏭️').setStyle(ButtonStyle.Secondary).setDisabled(page === pages.length - 1),
    new ButtonBuilder().setCustomId(`${id}_stop`).setEmoji('⏹️').setStyle(ButtonStyle.Danger),
  );

  const reply = interaction.replied || interaction.deferred
    ? await interaction.editReply({ embeds: [pages[0]], components: [row()] })
    : await interaction.reply({ embeds: [pages[0]], components: [row()], fetchReply: true });

  const collector = reply.createMessageComponentCollector({ filter: i => i.user.id === interaction.user.id && i.customId.startsWith(id), time: opts.timeout || 120000 });

  collector.on('collect', async i => {
    const action = i.customId.split('_').pop();
    if (action === 'first') page = 0;
    else if (action === 'prev') page = Math.max(0, page - 1);
    else if (action === 'next') page = Math.min(pages.length - 1, page + 1);
    else if (action === 'last') page = pages.length - 1;
    else if (action === 'stop') { collector.stop(); return i.update({ components: [] }); }
    await i.update({ embeds: [pages[page]], components: [row()] });
  });

  collector.on('end', () => {
    reply.edit({ components: [] }).catch(() => {});
  });
}

async function paginateMsg(message, pages, opts = {}) {
  if (!pages.length) return;
  if (pages.length === 1) return message.reply({ embeds: [pages[0]] });

  let page = 0;
  const msg = await message.reply({ embeds: [pages[0]] });
  await msg.react('⏮️');
  await msg.react('◀️');
  await msg.react('▶️');
  await msg.react('⏭️');
  await msg.react('⏹️');

  const collector = msg.createReactionCollector({ filter: (r, u) => u.id === message.author.id && ['⏮️', '◀️', '▶️', '⏭️', '⏹️'].includes(r.emoji.name), time: opts.timeout || 120000 });
  collector.on('collect', async (r, u) => {
    r.users.remove(u).catch(() => {});
    if (r.emoji.name === '⏮️') page = 0;
    else if (r.emoji.name === '◀️') page = Math.max(0, page - 1);
    else if (r.emoji.name === '▶️') page = Math.min(pages.length - 1, page + 1);
    else if (r.emoji.name === '⏭️') page = pages.length - 1;
    else { collector.stop(); return msg.reactions.removeAll().catch(() => {}); }
    msg.edit({ embeds: [pages[page]] });
  });
  collector.on('end', () => msg.reactions.removeAll().catch(() => {}));
}

module.exports = { paginate, paginateMsg };
