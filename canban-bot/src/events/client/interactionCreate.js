const logger = require('../../utils/logger');
const contextMenuHandler = require('../../handlers/ContextMenuHandler');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {
      if (interaction.isChatInputCommand()) {
        await client.slashHandler.handle(interaction);
      } else if (interaction.isButton()) {
        await client.buttonHandler.handle(interaction);
      } else if (interaction.isStringSelectMenu() || interaction.isRoleSelectMenu()) {
        await client.selectMenuHandler.handle(interaction);
      } else if (interaction.isModalSubmit()) {
        await client.modalHandler.handle(interaction);
      } else if (interaction.isContextMenuCommand()) {
        await contextMenuHandler.handle(interaction, client);
      } else if (interaction.isAutocomplete()) {
        const cmd = client.slashHandler.commands.get(interaction.commandName);
        if (cmd?.autocomplete) await cmd.autocomplete(interaction, client);
      }
    } catch (e) {
      logger.error('interactionCreate error', e);
    }
  },
};
