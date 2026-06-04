const logger = require('../utils/logger');
const embeds = require('../utils/embeds');

class ButtonHandler {
  constructor(client) {
    this.client = client;
    this.handlers = new Map();
  }

  register(prefix, handler) {
    this.handlers.set(prefix, handler);
  }

  async handle(interaction) {
    if (!interaction.isButton()) return;
    const id = interaction.customId;

    // Find matching handler by prefix
    for (const [prefix, handler] of this.handlers) {
      if (id.startsWith(prefix)) {
        try {
          await handler(interaction, this.client);
          return;
        } catch (e) {
          logger.error(`Button handler error for ${id}`, e);
          const errEmbed = embeds.error('Error', 'Something went wrong processing this button.');
          interaction.replied || interaction.deferred
            ? interaction.editReply({ embeds: [errEmbed] }).catch(() => {})
            : interaction.reply({ embeds: [errEmbed], ephemeral: true }).catch(() => {});
          return;
        }
      }
    }
  }
}

module.exports = ButtonHandler;
