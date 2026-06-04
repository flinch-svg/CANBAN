const welcomeService = require('../../services/WelcomeService');
const antiRaidService = require('../../services/AntiRaidService');
const inviteService = require('../../services/InviteService');
const loggingService = require('../../services/LoggingService');
const logger = require('../../utils/logger');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    try {
      // Anti-raid check (includes alt detection)
      await antiRaidService.onMemberJoin(member);

      // Find inviter
      const { inviter, code } = await inviteService.findInviter(member.guild);
      if (inviter) {
        inviteService.trackInvite(member.guild.id, inviter.id, member.id, code);
      }

      // Log join
      await loggingService.logMemberJoin(member.guild, member);

      // Welcome message + role assignment
      await welcomeService.sendWelcome(member);
    } catch (e) {
      logger.error('guildMemberAdd error', e);
    }
  },
};
