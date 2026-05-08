const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        teamId: true,
        team: true,
        createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다.' });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/me/team
router.patch('/me/team', authenticate, async (req, res, next) => {
  try {
    const { teamId } = req.body;
    if (!teamId) return res.status(400).json({ message: 'teamId가 필요합니다.' });

    const team = await prisma.kboTeam.findUnique({ where: { id: Number(teamId) } });
    if (!team) return res.status(404).json({ message: '존재하지 않는 팀입니다.' });

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { teamId: Number(teamId) },
      select: { id: true, email: true, name: true, teamId: true, team: true },
    });

    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
