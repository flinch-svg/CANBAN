const logger = require('../utils/logger');
const embeds = require('../utils/embeds');

class ModalHandler {
  constructor(client) {
    this.client = client;
    this.handlers = new Map();
  }

  register(prefix, handler) {
    this.handlers.set(prefix, handler);
  }

  async handle(interaction) {
    if (!interaction.isModalSubmit()) return;
    const id = interaction.customId;

    for (const [prefix, handler] of this.handlers) {
      if (id.startsWith(prefix)) {
        try {
          await handler(interaction, this.client);
          return;
        } catch (e) {
          logger.error(`Modal handler error for ${id}`, e);
          interaction.replied || interaction.deferred
            ? interaction.editReply({ embeds: [embeds.error('Error', 'Something went wrong processing this form.')] }).catch(() => {})
            : interaction.reply({ embeds: [embeds.error('Error', 'Something went wrong processing this form.')], ephemeral: true }).catch(() => {});
        }
      }
    }
  }
}

module.exports = ModalHandler;
