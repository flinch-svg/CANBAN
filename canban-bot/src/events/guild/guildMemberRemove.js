const welcomeService = require('../../services/WelcomeService');
const loggingService = require('../../services/LoggingService');
const logger = require('../../utils/logger');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member) {
    try {
      await loggingService.logMemberLeave(member.guild, member);
      await welcomeService.sendGoodbye(member);
    } catch (e) {
      logger.error('guildMemberRemove error', e);
    }
  },
};
