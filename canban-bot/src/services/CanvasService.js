const logger = require('../utils/logger');

let canvas, createCanvas, loadImage, registerFont;
try {
  ({ createCanvas, loadImage, registerFont } = require('canvas'));
  canvas = true;
} catch {
  canvas = false;
  logger.warn('Canvas module not available — image generation disabled');
}

class CanvasService {
  isAvailable() { return !!canvas; }

  async welcome(member, settings = {}) {
    if (!canvas) return null;
    try {
      const c = createCanvas(800, 250);
      const ctx = c.getContext('2d');

      // Background
      ctx.fillStyle = `#${settings.color || '2C2F33'}`;
      ctx.fillRect(0, 0, 800, 250);

      // Border
      ctx.strokeStyle = `#${settings.welcome_color || '5865F2'}`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 792, 242);

      // Avatar circle
      const avatarUrl = member.user.displayAvatarURL({ extension: 'png', size: 256 });
      const avatar = await loadImage(avatarUrl);
      ctx.save();
      ctx.beginPath();
      ctx.arc(125, 125, 90, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(avatar, 35, 35, 180, 180);
      ctx.restore();

      // Text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('Welcome!', 250, 100);

      ctx.font = '28px sans-serif';
      ctx.fillStyle = '#DCDDDE';
      ctx.fillText(member.user.username, 250, 145);

      ctx.font = '20px sans-serif';
      ctx.fillStyle = '#999999';
      ctx.fillText(`Member #${member.guild.memberCount}`, 250, 185);

      return c.toBuffer('image/png');
    } catch (e) {
      logger.error('Welcome card error', e);
      return null;
    }
  }

  async ship(user1, user2, score) {
    if (!canvas) return null;
    try {
      const c = createCanvas(500, 180);
      const ctx = c.getContext('2d');

      ctx.fillStyle = '#2C2F33';
      ctx.fillRect(0, 0, 500, 180);

      const av1 = await loadImage(user1.displayAvatarURL({ extension: 'png', size: 128 }));
      const av2 = await loadImage(user2.displayAvatarURL({ extension: 'png', size: 128 }));

      ctx.save(); ctx.beginPath(); ctx.arc(80, 90, 70, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(av1, 10, 20, 140, 140); ctx.restore();

      ctx.save(); ctx.beginPath(); ctx.arc(420, 90, 70, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(av2, 350, 20, 140, 140); ctx.restore();

      ctx.fillStyle = score >= 70 ? '#FF69B4' : score >= 40 ? '#FFA500' : '#999999';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${score}%`, 250, 95);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '24px sans-serif';
      ctx.fillText('❤️', 250, 140);

      return c.toBuffer('image/png');
    } catch (e) {
      logger.error('Ship card error', e);
      return null;
    }
  }
}

module.exports = new CanvasService();
