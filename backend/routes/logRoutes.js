const express = require('express');
const controller = require('../controllers/logController');

const router = express.Router();

router.post('/logs', controller.createLog);
router.get('/logs/:studentId', controller.getLogsByStudent);
router.get('/leaderboard', controller.getLeaderboard);

module.exports = router;
