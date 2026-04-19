const StudyLog = require('../models/StudyLog');
const Student = require('../models/Student');

function startOfWeekUTC(date) {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
  d.setUTCDate(diff);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

exports.createLog = async (req, res) => {
  try {
    const { studentId } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const log = await StudyLog.create(req.body);
    res.status(201).json(log);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create log', error: error.message });
  }
};

exports.getLogsByStudent = async (req, res) => {
  try {
    const logs = await StudyLog.find({ studentId: req.params.studentId }).sort({ date: -1 });

    const totalHours = logs.reduce((sum, log) => sum + log.hoursStudied, 0);

    const weekStart = startOfWeekUTC(new Date());
    const weeklyHours = logs
      .filter((log) => new Date(log.date) >= weekStart)
      .reduce((sum, log) => sum + log.hoursStudied, 0);

    const uniqueStudyDays = [...new Set(logs.map((log) => new Date(log.date).toISOString().slice(0, 10)))].sort().reverse();
    let streak = 0;
    let cursor = new Date();
    cursor.setUTCHours(0, 0, 0, 0);
    for (const day of uniqueStudyDays) {
      const date = new Date(`${day}T00:00:00.000Z`);
      if (date.getTime() === cursor.getTime()) {
        streak += 1;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      } else if (date.getTime() < cursor.getTime()) {
        break;
      }
    }

    res.json({
      logs,
      totalHours: Number(totalHours.toFixed(2)),
      weeklyHours: Number(weeklyHours.toFixed(2)),
      streak
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};

exports.getLeaderboard = async (_req, res) => {
  try {
    const leaderboard = await Student.aggregate([
      {
        $lookup: {
          from: 'studylogs',
          localField: '_id',
          foreignField: 'studentId',
          as: 'logs'
        }
      },
      {
        $addFields: {
          totalHours: { $sum: '$logs.hoursStudied' },
          completionPercentage: {
            $cond: [
              { $gt: ['$totalChapters', 0] },
              { $multiply: [{ $divide: ['$completedChapters', '$totalChapters'] }, 100] },
              0
            ]
          }
        }
      },
      { $sort: { totalHours: -1, completionPercentage: -1, createdAt: 1 } },
      {
        $project: {
          name: 1,
          totalHours: { $round: ['$totalHours', 2] },
          completionPercentage: { $round: ['$completionPercentage', 0] },
          totalChapters: 1,
          completedChapters: 1
        }
      }
    ]);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load leaderboard', error: error.message });
  }
};
