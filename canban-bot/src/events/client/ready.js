const { ActivityType } = require('discord.js');
const cron = require('node-cron');
const logger = require('../../utils/logger');
const giveawayService = require('../../services/GiveawayService');
const tempActionService = require('../../services/TempActionService');
const reminderService = require('../../services/ReminderService');
const inviteService = require('../../services/InviteService');
const { db } = require('../../database');

const statuses = [
  { type: ActivityType.Watching, name: '{guilds} servers' },
  { type: ActivityType.Listening, name: '{users} users' },
  { type: ActivityType.Playing, name: '/help' },
  { type: ActivityType.Watching, name: 'CANBAN Bot' },
];
let statusIndex = 0;

function setStatus(client) {
  const s = statuses[statusIndex % statuses.length];
  const name = s.name
    .replace('{guilds}', client.guilds.cache.size)
    .replace('{users}', client.guilds.cache.reduce((a, g) => a + g.memberCount, 0));
  client.user.setActivity(name, { type: s.type });
  statusIndex++;
}

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    logger.info(`Logged in as ${client.user.tag}`);
    logger.info(`Serving ${client.guilds.cache.size} guilds`);

    // Register slash + context menu commands
    await client.slashHandler.register();

    // Set initial status
    setStatus(client);

    // Rotate status every 5 minutes
    setInterval(() => setStatus(client), 5 * 60 * 1000);

    // Cache all guild invites
    for (const [, guild] of client.guilds.cache) {
      inviteService.cacheInvites(guild).catch(() => {});
    }

    // Schedule active giveaways
    giveawayService.scheduleAll(client);

    // Cron: Temp actions every 60 seconds
    cron.schedule('* * * * *', async () => {
      await tempActionService.process(client);
    });

    // Cron: Reminders every 30 seconds
    cron.schedule('*/30 * * * * *', async () => {
      await reminderService.process(client);
    });

    // Cron: Clean up old antiraid joins every hour
    cron.schedule('0 * * * *', () => {
      const cutoff = Math.floor((Date.now() - 86400000) / 1000);
      db.prepare('DELETE FROM antiraid_joins WHERE joined_at < ?').run(cutoff);
    });

    // Cron: Clean up old snipes every 10 minutes
    cron.schedule('*/10 * * * *', () => {
      const cutoff = Math.floor((Date.now() - 600000) / 1000);
      db.prepare('DELETE FROM snipes WHERE created_at < ?').run(cutoff);
    });

    logger.info('CANBAN is fully online!');
  },
};
