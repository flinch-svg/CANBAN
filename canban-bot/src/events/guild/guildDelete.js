const logger = require('../../utils/logger');

module.exports = {
  name: 'guildDelete',
  async execute(guild) {
    logger.info(`Left guild: ${guild.name} (${guild.id})`);
    // Note: We keep data for potential re-join; production bots may auto-clean after N days
  },
};
