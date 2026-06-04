const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const embeds = require('../../../utils/embeds');

const truths = [
  'What is your biggest fear?', 'Have you ever lied to a friend?', 'What is your most embarrassing moment?',
  'What is something you have never told anyone?', 'Who is your secret crush?', 'What was your worst date ever?',
  'What is the most childish thing you still do?', 'Have you ever cheated on a test?',
];
const dares = [
  'Do 10 push-ups right now', 'Send a funny emoji to the last person you texted',
  'Change your avatar for 1 hour', 'Type the alphabet backwards',
  'Sing a short song in VC', 'Say something nice about everyone online',
  'Post a selfie', 'Send a meme to your parent',
];

module.exports = {
  data: new SlashCommandBuilder().setName('truthordare').setDescription('Play Truth or Dare'),
  async execute(interaction) {
    const id = `tod_${interaction.id}`;
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`${id}_truth`).setLabel('🧠 Truth').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId(`${id}_dare`).setLabel('🔥 Dare').setStyle(ButtonStyle.Danger),
    );
    await interaction.reply({ embeds: [embeds.info('Truth or Dare', 'Pick your poison!')], components: [row] });

    const handler = async (btn) => {
      if (!btn.customId.startsWith(id)) return;
      const type = btn.customId.endsWith('_truth') ? 'truth' : 'dare';
      const list = type === 'truth' ? truths : dares;
      const pick = list[Math.floor(Math.random() * list.length)];
      await btn.update({ embeds: [embeds.info(type === 'truth' ? '🧠 Truth' : '🔥 Dare', pick)], components: [] });
    };
    interaction.client.buttonHandler.register(id, handler);
    setTimeout(() => interaction.editReply({ components: [] }).catch(() => {}), 60000);
  },
};
