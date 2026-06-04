const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
const embeds = require('../utils/embeds');
const { getCooldown, setCooldown } = require('../cache');
const { isBlacklisted } = require('../database');
const config = require('../config');

const cooldownTimes = { default: 3000, mod: 10000, mass: 30000, owner: 0 };

class CommandHandler {
  constructor(client) {
    this.client = client;
    this.commands = new Map();
    this.aliases = new Map();
  }

  load() {
    const baseDir = path.join(__dirname, '../commands/prefix');
    const categories = fs.readdirSync(baseDir);
    for (const cat of categories) {
      const catPath = path.join(baseDir, cat);
      if (!fs.statSync(catPath).isDirectory()) continue;
      const files = fs.readdirSync(catPath).filter(f => f.endsWith('.js'));
      for (const file of files) {
        try {
          const cmd = require(path.join(catPath, file));
          if (!cmd.name) continue;
          this.commands.set(cmd.name, { ...cmd, category: cat });
          if (cmd.aliases) cmd.aliases.forEach(a => this.aliases.set(a, cmd.name));
          logger.debug(`Loaded prefix command: ${cmd.name}`);
        } catch (e) {
          logger.error(`Failed to load prefix command ${file}`, e);
        }
      }
    }
    logger.info(`Loaded ${this.commands.size} prefix commands`);
  }

  reload(name) {
    const cmd = this.commands.get(name);
    if (!cmd) return false;
    const catPath = path.join(__dirname, '../commands/prefix', cmd.category, `${name}.js`);
    delete require.cache[require.resolve(catPath)];
    const newCmd = require(catPath);
    this.commands.set(name, { ...newCmd, category: cmd.category });
    return true;
  }

  async handle(message) {
    if (message.author.bot) return;

    // Get prefix for this guild
    let prefix = config.prefix;
    if (message.guild) {
      const { ensureGuild } = require('../database');
      const guild = ensureGuild(message.guild.id);
      prefix = guild?.prefix || config.prefix;
    }

    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const cmdName = args.shift().toLowerCase();
    const cmd = this.commands.get(cmdName) || this.commands.get(this.aliases.get(cmdName));
    if (!cmd) return;

    // Blacklist check
    if (isBlacklisted('user', message.author.id)) return;
    if (message.guild && isBlacklisted('guild', message.guild.id)) return;

    // Guild-only check
    if (cmd.guildOnly && !message.guild) {
      return message.reply({ embeds: [embeds.error('Server Only', 'This command can only be used in a server.')] });
    }

    // Owner-only check
    if (cmd.ownerOnly && message.author.id !== config.ownerId) {
      return message.reply({ embeds: [embeds.error('Owner Only', 'This command is restricted to the bot owner.')] });
    }

    // Permission check
    if (cmd.userPerms && message.guild) {
      if (!cmd.userPerms.every(p => message.member.permissions.has(p))) {
        return message.reply({ embeds: [embeds.error('Missing Permissions', `You need: ${cmd.userPerms.join(', ')}`)] });
      }
    }

    // Bot permission check
    if (cmd.botPerms && message.guild) {
      if (!cmd.botPerms.every(p => message.guild.members.me.permissions.has(p))) {
        return message.reply({ embeds: [embeds.error('Bot Missing Permissions', `I need: ${cmd.botPerms.join(', ')}`)] });
      }
    }

    // Cooldown
    const cdTime = cooldownTimes[cmd.cooldown || 'default'];
    if (cdTime > 0) {
      const expires = getCooldown(message.author.id, cmd.name);
      if (expires && Date.now() < expires) {
        const left = ((expires - Date.now()) / 1000).toFixed(1);
        return message.reply({ embeds: [embeds.warning('Cooldown', `Wait **${left}s** before using \`${cmd.name}\` again.`)] });
      }
      setCooldown(message.author.id, cmd.name, cdTime);
    }

    try {
      logger.command(message.author.tag, cmd.name, message.guild?.name);
      await cmd.execute(message, args, this.client);
    } catch (e) {
      logger.error(`Error in prefix command ${cmd.name}`, e);
      message.reply({ embeds: [embeds.error('Command Error', 'An error occurred while running this command.')] }).catch(() => {});
    }
  }
}

module.exports = CommandHandler;
