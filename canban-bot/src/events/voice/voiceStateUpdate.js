const loggingService = require('../../services/LoggingService');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    if (!newState.guild) return;
    await loggingService.logVoice(newState.guild, newState.member, oldState, newState);
  },
};
