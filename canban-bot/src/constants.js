module.exports = {
  EMBED_COLORS: {
    INFO: 0x5865F2,
    ERROR: 0xED4245,
    SUCCESS: 0x57F287,
    WARNING: 0xFEE75C,
  },

  COOLDOWN_TYPES: {
    DEFAULT: 'default',
    MOD: 'mod',
    MASS: 'mass',
    OWNER: 'owner',
  },

  AUTOMOD_ACTIONS: ['warn', 'mute', 'kick', 'ban', 'delete'],
  ANTIRAID_LEVELS: ['off', 'low', 'medium', 'high'],
  ANTIRAID_ACTIONS: ['kick', 'mute', 'ban', 'lock'],

  LANGUAGES: ['en', 'es', 'fr', 'de', 'ru'],

  SNIPE_EXPIRY: 10 * 60 * 1000,

  TICKET_PRIORITIES: ['low', 'medium', 'high', 'urgent'],

  REACTION_MODES: ['normal', 'unique', 'verify', 'reverse'],

  PERMISSION_NAMES: {
    KickMembers: 'Kick Members',
    BanMembers: 'Ban Members',
    ManageServer: 'Manage Server',
    ManageRoles: 'Manage Roles',
    ManageChannels: 'Manage Channels',
    ManageMessages: 'Manage Messages',
    ManageNicknames: 'Manage Nicknames',
    MuteMembers: 'Mute Members',
    DeafenMembers: 'Deafen Members',
    MoveMembers: 'Move Members',
    ModerateMembers: 'Moderate Members',
    Administrator: 'Administrator',
    CreatePublicThreads: 'Create Public Threads',
    ManageThreads: 'Manage Threads',
  },

  EIGHTBALL_RESPONSES: [
    'It is certain.', 'It is decidedly so.', 'Without a doubt.', 'Yes, definitely.',
    'You may rely on it.', 'As I see it, yes.', 'Most likely.', 'Outlook good.',
    'Yes.', 'Signs point to yes.', 'Reply hazy, try again.', 'Ask again later.',
    'Better not tell you now.', 'Cannot predict now.', 'Concentrate and ask again.',
    "Don't count on it.", 'My reply is no.', 'My sources say no.',
    'Outlook not so good.', 'Very doubtful.',
  ],

  WORK_RESPONSES: [
    'You worked as a pizza delivery driver', 'You mined crypto all day',
    'You drove for Uber', 'You freelanced as a web developer',
    'You walked dogs in the park', 'You sold lemonade',
    'You streamed on Twitch', 'You wrote a blog post',
    'You tutored students online', 'You fixed computers',
  ],

  CRIME_RESPONSES: [
    'You robbed a convenience store', 'You hacked into a bank',
    'You sold counterfeit goods', 'You ran a scam operation',
    'You stole a car', 'You pickpocketed tourists',
  ],

  CRIME_FAIL_RESPONSES: [
    'You got caught by the police!', 'Security caught you red-handed!',
    'Your accomplice snitched on you!', 'You tripped the alarm!',
  ],

  SLOT_EMOJIS: ['🍒', '🍋', '🍊', '🍇', '💎', '⭐', '🎰'],

  TRIVIA_CATEGORIES: ['general', 'science', 'history', 'sports', 'music', 'movies', 'geography'],

  HANGMAN_WORDS: {
    general: ['javascript', 'discord', 'programming', 'developer', 'moderator', 'canban', 'chatbot'],
    animals: ['elephant', 'giraffe', 'penguin', 'crocodile', 'butterfly'],
    countries: ['australia', 'brazil', 'canada', 'denmark', 'ethiopia'],
  },

  MAX_WARNINGS_AUTO_ACTION: 3,
};
