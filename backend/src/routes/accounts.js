const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/accounts/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const account = await prisma.account.findUnique({
      where: { userId: req.userId },
      select: { id: true, balance: true, createdAt: true },
    });
    if (!account) return res.status(404).json({ message: '계좌를 찾을 수 없습니다.' });
    res.json(account);
  } catch (err) {
    next(err);
  }
});

// GET /api/accounts/me/history
router.get('/me/history', authenticate, async (req, res, next) => {
  try {
    const account = await prisma.account.findUnique({ where: { userId: req.userId } });
    if (!account) return res.status(404).json({ message: '계좌를 찾을 수 없습니다.' });

    const transactions = await prisma.transaction.findMany({
      where: { accountId: account.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json(transactions);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
