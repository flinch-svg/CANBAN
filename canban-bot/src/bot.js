require('dotenv').config();

const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const path = require('path');
const fs = require('fs');
const figlet = require('figlet');

const config = require('./config');
const logger = require('./utils/logger');
const { init: initDb } = require('./database');
const { initRedis } = require('./cache');

const CommandHandler = require('./handlers/CommandHandler');
const SlashHandler = require('./handlers/SlashHandler');
const ButtonHandler = require('./handlers/ButtonHandler');
const SelectMenuHandler = require('./handlers/SelectMenuHandler');
const ModalHandler = require('./handlers/ModalHandler');
const contextMenuHandler = require('./handlers/ContextMenuHandler');

// Validate required env vars
if (!config.token) {
  console.error('\x1b[31m[ERROR]\x1b[0m TOKEN is not set in .env. Copy .env.example to .env and fill it in.');
  process.exit(1);
}
if (!config.clientId) {
  console.error('\x1b[31m[ERROR]\x1b[0m CLIENT_ID is not set in .env.');
  process.exit(1);
}

// Print banner
try {
  console.log('\x1b[35m' + figlet.textSync('CANBAN', { font: 'Big' }) + '\x1b[0m');
} catch {}
console.log('\x1b[36mStarting CANBAN Bot...\x1b[0m\n');

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildIntegrations,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageTyping,
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.User,
    Partials.GuildMember,
  ],
  allowedMentions: { parse: ['users', 'roles'], repliedUser: true },
});

// Expose client globally for AntiNuke service
global.canbanClient = client;

// Attach handlers to client
client.commandHandler = new CommandHandler(client);
client.slashHandler = new SlashHandler(client);
client.buttonHandler = new ButtonHandler(client);
client.selectMenuHandler = new SelectMenuHandler(client);
client.modalHandler = new ModalHandler(client);

// Initialize database
initDb();

// Load command handlers
client.commandHandler.load();
client.slashHandler.load();

// Register built-in button handlers
registerButtonHandlers(client);

// Register built-in modal handlers
registerModalHandlers(client);

// Register built-in select menu handlers
registerSelectMenuHandlers(client);

// Load all events dynamically
loadEvents(client);

// Initialize Redis (optional, non-fatal)
initRedis(config.redisUrl).catch(() => {});

// Login
client.login(config.token).catch(err => {
  logger.error('Failed to login', err);
  process.exit(1);
});

// ─── Event Loader ─────────────────────────────────────────────────────────────
function loadEvents(client) {
  const eventsDir = path.join(__dirname, 'events');
  const subdirs = fs.readdirSync(eventsDir);
  let count = 0;

  for (const subdir of subdirs) {
    const subdirPath = path.join(eventsDir, subdir);
    if (!fs.statSync(subdirPath).isDirectory()) continue;
    const files = fs.readdirSync(subdirPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      try {
        const event = require(path.join(subdirPath, file));
        if (!event.name) continue;
        if (event.once) {
          client.once(event.name, (...args) => event.execute(...args, client));
        } else {
          client.on(event.name, (...args) => event.execute(...args, client));
        }
        count++;
      } catch (e) {
        logger.error(`Failed to load event ${file}`, e);
      }
    }
  }
  logger.info(`Loaded ${count} events`);
}

// ─── Built-in Button Handlers ──────────────────────────────────────────────────
function registerButtonHandlers(client) {
  // Giveaway enter button
  client.buttonHandler.register('giveaway_enter', async (btn) => {
    const giveawayService = require('./services/GiveawayService');
    const embeds = require('./utils/embeds');
    const result = await giveawayService.enter(btn.user.id, btn.message.id);
    if (!result.success) return btn.reply({ embeds: [embeds.error('Cannot Enter', result.reason)], ephemeral: true });

    // Update entry count
    try {
      const { EmbedBuilder } = require('discord.js');
      const oldEmbed = btn.message.embeds[0];
      if (oldEmbed) {
        const updated = EmbedBuilder.from(oldEmbed)
          .setFields(
            ...(oldEmbed.fields.map(f => f.name === 'Entries' ? { name: 'Entries', value: `${result.count}`, inline: true } : f))
          );
        await btn.update({ embeds: [updated] });
      }
    } catch {
      await btn.reply({ embeds: [require('./utils/embeds').success('Entered!', `You are now entry #${result.count}!`)], ephemeral: true });
    }
  });

  // Ticket close button
  client.buttonHandler.register('ticket_close', async (btn) => {
    const ticketService = require('./services/TicketService');
    const embeds = require('./utils/embeds');
    const { db } = require('./database');
    const ticket = db.prepare('SELECT * FROM tickets WHERE guild_id = ? AND channel_id = ?').get(btn.guild.id, btn.channel.id);
    if (!ticket) return btn.reply({ embeds: [embeds.error('Not a Ticket', 'This is not a ticket channel.')], ephemeral: true });
    await btn.reply({ embeds: [embeds.info('Closing Ticket', 'Closing in 5 seconds...')] });
    await ticketService.close(btn.guild, btn.channel.id, btn.user, 'Closed via button');
  });

  // Ticket claim button
  client.buttonHandler.register('ticket_claim', async (btn) => {
    const ticketService = require('./services/TicketService');
    const embeds = require('./utils/embeds');
    await ticketService.claim(btn.guild, btn.channel.id, btn.user.id);
    btn.reply({ embeds: [embeds.success('Claimed', `${btn.user.tag} has claimed this ticket.`)] });
  });

  // Ticket transcript button
  client.buttonHandler.register('ticket_transcript', async (btn) => {
    const { AttachmentBuilder } = require('discord.js');
    const msgs = await btn.channel.messages.fetch({ limit: 100 }).catch(() => null);
    if (!msgs) return btn.reply({ content: 'Could not fetch messages.', ephemeral: true });
    const sorted = [...msgs.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
    const text = sorted.map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '(embed)'}`).join('\n');
    const att = new AttachmentBuilder(Buffer.from(text), { name: 'transcript.txt' });
    btn.reply({ files: [att], content: 'Here is your transcript!', ephemeral: true });
  });

  // Button role handler
  client.buttonHandler.register('buttonrole_', async (btn) => {
    const { db } = require('./database');
    const embeds = require('./utils/embeds');
    const rr = db.prepare('SELECT * FROM button_roles WHERE custom_id = ? AND guild_id = ?').get(btn.customId, btn.guild.id);
    if (!rr) return btn.reply({ content: 'Role not found.', ephemeral: true });
    const member = btn.member;
    const role = btn.guild.roles.cache.get(rr.role_id);
    if (!role) return btn.reply({ content: 'Role no longer exists.', ephemeral: true });
    if (member.roles.cache.has(role.id)) {
      await member.roles.remove(role);
      btn.reply({ embeds: [embeds.info('Role Removed', `Removed ${role.name}`)], ephemeral: true });
    } else {
      await member.roles.add(role);
      btn.reply({ embeds: [embeds.success('Role Added', `Added ${role.name}`)], ephemeral: true });
    }
  });

  // Context menu note modal handler (registered here)
  client.buttonHandler.register('note_ctx_', async () => {}); // Placeholder; modal handles it
}

// ─── Built-in Modal Handlers ───────────────────────────────────────────────────
function registerModalHandlers(client) {
  // Context menu note
  client.modalHandler.register('note_ctx_', async (interaction) => {
    const caseService = require('./services/CaseService');
    const embeds = require('./utils/embeds');
    const targetId = interaction.customId.replace('note_ctx_', '');
    const note = interaction.fields.getTextInputValue('note');
    caseService.addNote(interaction.guild.id, targetId, interaction.user.id, note);
    interaction.reply({ embeds: [embeds.success('Note Added', 'Moderator note saved.')], ephemeral: true });
  });
}

// ─── Built-in Select Menu Handlers ─────────────────────────────────────────────
function registerSelectMenuHandlers(client) {
  // Select role menus
  client.selectMenuHandler.register('selectrole_', async (interaction) => {
    const { db } = require('./database');
    const embeds = require('./utils/embeds');
    const selected = interaction.values;
    const all = db.prepare('SELECT * FROM select_roles WHERE message_id = ? AND guild_id = ?').all(interaction.message.id, interaction.guild.id);

    // Remove all roles from this menu, then add selected
    for (const r of all) {
      await interaction.member.roles.remove(r.role_id).catch(() => {});
    }
    for (const roleId of selected) {
      await interaction.member.roles.add(roleId).catch(() => {});
    }
    interaction.reply({ embeds: [embeds.success('Roles Updated', `You now have: ${selected.map(id => `<@&${id}>`).join(', ') || 'none'}`)], ephemeral: true });
  });
}

// ─── Global Error Handling ─────────────────────────────────────────────────────
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', reason);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', err);
  process.exit(1);
});

process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  client.destroy();
  process.exit(0);
});
