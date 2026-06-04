const { setSnipe, getSnipe, clearSnipe } = require('../cache');

class SnipeService {
  setDelete(message) {
    setSnipe(message.channel.id, 'delete', {
      content: message.content,
      author: { tag: message.author.tag, id: message.author.id, avatar: message.author.displayAvatarURL() },
      attachments: [...message.attachments.values()].map(a => a.url),
    });
  }

  setEdit(message, oldContent) {
    setSnipe(message.channel.id, 'edit', {
      before: oldContent,
      after: message.content,
      author: { tag: message.author.tag, id: message.author.id, avatar: message.author.displayAvatarURL() },
      url: message.url,
    });
  }

  getDelete(channelId) { return getSnipe(channelId, 'delete'); }
  getEdit(channelId) { return getSnipe(channelId, 'edit'); }
  clear(channelId) { clearSnipe(channelId); }
}

module.exports = new SnipeService();
