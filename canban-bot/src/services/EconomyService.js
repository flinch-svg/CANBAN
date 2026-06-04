const { db, ensureUser } = require('../database');
const config = require('../config');

class EconomyService {
  getUser(userId) {
    return ensureUser(userId);
  }

  addBalance(userId, amount) {
    ensureUser(userId);
    db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(amount, userId);
  }

  removeBalance(userId, amount) {
    ensureUser(userId);
    db.prepare('UPDATE users SET balance = MAX(0, balance - ?) WHERE id = ?').run(amount, userId);
  }

  setBalance(userId, amount) {
    ensureUser(userId);
    db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(amount, userId);
  }

  addBank(userId, amount) {
    ensureUser(userId);
    db.prepare('UPDATE users SET bank = bank + ? WHERE id = ?').run(amount, userId);
  }

  removeBank(userId, amount) {
    ensureUser(userId);
    db.prepare('UPDATE users SET bank = MAX(0, bank - ?) WHERE id = ?').run(amount, userId);
  }

  transfer(fromId, toId, amount) {
    const from = ensureUser(fromId);
    if (from.balance < amount) return false;
    this.removeBalance(fromId, amount);
    this.addBalance(toId, amount);
    return true;
  }

  daily(userId) {
    const user = ensureUser(userId);
    const now = Date.now();
    const lastDaily = user.last_daily ? user.last_daily * 1000 : 0;
    const yesterday = now - 86400000;
    const twoDaysAgo = now - 172800000;

    if (lastDaily > yesterday) {
      const nextReset = lastDaily + 86400000;
      return { success: false, nextReset };
    }

    let streak = user.daily_streak || 0;
    if (lastDaily > twoDaysAgo) streak++;
    else streak = 1;

    const multiplier = 1 + (Math.min(streak, 30) - 1) * 0.05;
    const amount = Math.floor(config.economy.dailyBase * multiplier);

    db.prepare('UPDATE users SET balance = balance + ?, daily_streak = ?, last_daily = ? WHERE id = ?')
      .run(amount, streak, Math.floor(now / 1000), userId);

    return { success: true, amount, streak, multiplier };
  }

  weekly(userId) {
    const user = ensureUser(userId);
    const now = Date.now();
    const lastWeekly = user.last_weekly ? user.last_weekly * 1000 : 0;
    const weekAgo = now - 604800000;

    if (lastWeekly > weekAgo) {
      return { success: false, nextReset: lastWeekly + 604800000 };
    }

    const amount = config.economy.weeklyBase;
    db.prepare('UPDATE users SET balance = balance + ?, last_weekly = ? WHERE id = ?').run(amount, Math.floor(now / 1000), userId);
    return { success: true, amount };
  }

  work(userId) {
    const { WORK_RESPONSES } = require('../constants');
    const response = WORK_RESPONSES[Math.floor(Math.random() * WORK_RESPONSES.length)];
    const amount = Math.floor(Math.random() * (config.economy.workMax - config.economy.workMin + 1)) + config.economy.workMin;
    this.addBalance(userId, amount);
    return { response, amount };
  }

  crime(userId) {
    const { CRIME_RESPONSES, CRIME_FAIL_RESPONSES } = require('../constants');
    const failed = Math.random() < config.economy.crimeFail;
    if (failed) {
      const fine = Math.floor(Math.random() * 200) + 50;
      this.removeBalance(userId, fine);
      return { success: false, response: CRIME_FAIL_RESPONSES[Math.floor(Math.random() * CRIME_FAIL_RESPONSES.length)], amount: fine };
    }
    const response = CRIME_RESPONSES[Math.floor(Math.random() * CRIME_RESPONSES.length)];
    const amount = Math.floor(Math.random() * (config.economy.crimeMax - config.economy.crimeMin + 1)) + config.economy.crimeMin;
    this.addBalance(userId, amount);
    return { success: true, response, amount };
  }

  rob(robberId, targetId) {
    const robber = ensureUser(robberId);
    const target = ensureUser(targetId);
    if (target.balance < 100) return { success: false, reason: 'Target has less than 100 coins.' };
    if (Math.random() < config.economy.robFail) {
      const fine = Math.floor(robber.balance * 0.2);
      this.removeBalance(robberId, fine);
      return { success: false, caught: true, fine };
    }
    const pct = config.economy.robMin + Math.random() * (config.economy.robMax - config.economy.robMin);
    const amount = Math.floor(target.balance * pct);
    this.removeBalance(targetId, amount);
    this.addBalance(robberId, amount);
    return { success: true, amount };
  }

  slots(userId, bet) {
    const { SLOT_EMOJIS } = require('../constants');
    const spin = () => SLOT_EMOJIS[Math.floor(Math.random() * SLOT_EMOJIS.length)];
    const r = [spin(), spin(), spin()];
    let multiplier = 0;
    if (r[0] === r[1] && r[1] === r[2]) multiplier = r[0] === '💎' ? 10 : r[0] === '⭐' ? 7 : 5;
    else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) multiplier = 2;
    const win = Math.floor(bet * multiplier);
    if (multiplier > 0) this.addBalance(userId, win - bet);
    else this.removeBalance(userId, bet);
    return { reels: r, multiplier, win, bet };
  }

  getLeaderboard(type, limit = 10) {
    const col = type === 'bank' ? 'bank' : 'balance';
    return db.prepare(`SELECT id, ${col} as amount FROM users ORDER BY ${col} DESC LIMIT ?`).all(limit);
  }

  getRepLeaderboard(limit = 10) {
    return db.prepare('SELECT id, reputation FROM users ORDER BY reputation DESC LIMIT ?').all(limit);
  }
}

module.exports = new EconomyService();
