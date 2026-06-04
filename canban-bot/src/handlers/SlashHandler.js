const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const logger = require('../utils/logger');
const embeds = require('../utils/embeds');
const { getCooldown, setCooldown } = require('../cache');
const { isBlacklisted } = require('../database');
const config = require('../config');

const cooldownTimes = { default: 3000, mod: 10000, mass: 30000, owner: 0 };

class SlashHandler {
  constructor(client) {
    this.client = client;
    this.commands = new Map();
  }

  load() {
    const baseDir = path.join(__dirname, '../commands/slash');
    const categories = fs.readdirSync(baseDir);
    for (const cat of categories) {
      const catPath = path.join(baseDir, cat);
      if (!fs.statSync(catPath).isDirectory()) continue;
      const files = fs.readdirSync(catPath).filter(f => f.endsWith('.js'));
      for (const file of files) {
        try {
          const cmd = require(path.join(catPath, file));
          if (!cmd.data) continue;
          this.commands.set(cmd.data.name, { ...cmd, category: cat });
          logger.debug(`Loaded slash command: ${cmd.data.name}`);
        } catch (e) {
          logger.error(`Failed to load slash command ${file}`, e);
        }
      }
    }
    logger.info(`Loaded ${this.commands.size} slash commands`);
  }

  async register() {
    const rest = new REST({ version: '10' }).setToken(config.token);
    const body = [...this.commands.values()].map(c => c.data.toJSON());
    try {
      await rest.put(Routes.applicationCommands(config.clientId), { body });
      logger.info(`Registered ${body.length} global slash commands`);
    } catch (e) {
      logger.error('Failed to register slash commands', e);
    }
  }

  async handle(interaction) {
    if (!interaction.isChatInputCommand()) return;
    const cmd = this.commands.get(interaction.commandName);
    if (!cmd) return;

    // Blacklist check
    if (isBlacklisted('user', interaction.user.id)) return;
    if (interaction.guild && isBlacklisted('guild', interaction.guild.id)) return;

    // Guild-only
    if (cmd.guildOnly && !interaction.guild) {
      return interaction.reply({ embeds: [embeds.error('Server Only', 'This command can only be used in a server.')], ephemeral: true });
    }

    // Owner-only
    if (cmd.ownerOnly && interaction.user.id !== config.ownerId) {
      return interaction.reply({ embeds: [embeds.error('Owner Only', 'This command is restricted to the bot owner.')], ephemeral: true });
    }

    // Permission check
    if (cmd.userPerms && interaction.guild) {
      const missing = cmd.userPerms.filter(p => !interaction.memberPermissions.has(p));
      if (missing.length) {
        return interaction.reply({ embeds: [embeds.error('Missing Permissions', `You need: ${missing.join(', ')}`)], ephemeral: true });
      }
    }

    // Cooldown
    const cdTime = cooldownTimes[cmd.cooldown || 'default'];
    if (cdTime > 0) {
      const expires = getCooldown(interaction.user.id, cmd.data.name);
      if (expires && Date.now() < expires) {
        const left = ((expires - Date.now()) / 1000).toFixed(1);
        return interaction.reply({ embeds: [embeds.warning('Cooldown', `Wait **${left}s** before using this command again.`)], ephemeral: true });
      }
      setCooldown(interaction.user.id, cmd.data.name, cdTime);
    }

    try {
      logger.command(interaction.user.tag, cmd.data.name, interaction.guild?.name);
      await cmd.execute(interaction, this.client);
    } catch (e) {
      logger.error(`Error in slash command ${cmd.data.name}`, e);
      const errEmbed = embeds.error('Command Error', 'An error occurred while running this command.');
      if (interaction.replied || interaction.deferred) {
        interaction.editReply({ embeds: [errEmbed] }).catch(() => {});
      } else {
        interaction.reply({ embeds: [errEmbed], ephemeral: true }).catch(() => {});
      }
    }
  }
}

module.exports = SlashHandler;
