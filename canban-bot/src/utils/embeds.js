const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function info(title, description, fields = []) {
  const e = new EmbedBuilder().setColor(config.colors.info).setTimestamp();
  if (title) e.setTitle(title);
  if (description) e.setDescription(description);
  if (fields.length) e.addFields(fields);
  return e;
}

function success(title, description, fields = []) {
  const e = new EmbedBuilder().setColor(config.colors.success).setTimestamp();
  if (title) e.setTitle('✅ ' + title);
  if (description) e.setDescription(description);
  if (fields.length) e.addFields(fields);
  return e;
}

function error(title, description) {
  return new EmbedBuilder()
    .setColor(config.colors.error)
    .setTitle('❌ ' + (title || 'Error'))
    .setDescription(description || 'An unexpected error occurred.')
    .setTimestamp();
}

function warning(title, description) {
  return new EmbedBuilder()
    .setColor(config.colors.warning)
    .setTitle('⚠️ ' + (title || 'Warning'))
    .setDescription(description || '')
    .setTimestamp();
}

function mod(action, target, moderator, reason, caseNum, extra = {}) {
  const colorMap = {
    ban: config.colors.error, kick: 0xFF7700, mute: config.colors.warning,
    warn: config.colors.warning, unban: config.colors.success, unmute: config.colors.success,
    timeout: config.colors.warning, jail: 0x9B59B6, unjail: config.colors.success,
    tempban: config.colors.error, softban: 0xFF5500,
  };
  const e = new EmbedBuilder()
    .setColor(colorMap[action] || config.colors.info)
    .setTitle(`🔨 ${action.charAt(0).toUpperCase() + action.slice(1)}`)
    .addFields(
      { name: 'Target', value: target?.tag || target || 'Unknown', inline: true },
      { name: 'Moderator', value: moderator?.tag || moderator || 'System', inline: true },
      { name: 'Reason', value: reason || 'No reason provided' },
    )
    .setTimestamp();
  if (caseNum) e.setFooter({ text: `Case #${caseNum}` });
  if (extra.duration) e.addFields({ name: 'Duration', value: extra.duration, inline: true });
  return e;
}

function paginate(items, page, perPage, title, color) {
  const totalPages = Math.ceil(items.length / perPage);
  const chunk = items.slice((page - 1) * perPage, page * perPage);
  return new EmbedBuilder()
    .setColor(color || config.colors.info)
    .setTitle(title)
    .setDescription(chunk.join('\n') || 'No items.')
    .setFooter({ text: `Page ${page}/${totalPages} • ${items.length} total` })
    .setTimestamp();
}

module.exports = { info, success, error, warning, mod, paginate };
