const Student = require('../models/Student');
const StudyLog = require('../models/StudyLog');

exports.createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create student', error: error.message });
  }
};

exports.getStudents = async (_req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    const hoursAgg = await StudyLog.aggregate([
      { $group: { _id: '$studentId', totalHours: { $sum: '$hoursStudied' } } }
    ]);

    const hoursMap = hoursAgg.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.totalHours;
      return acc;
    }, {});

    const payload = students.map((student) => ({
      ...student.toJSON(),
      totalHoursStudied: Number((hoursMap[student._id.toString()] || 0).toFixed(2)),
      atRisk: student.progressPercent < 50
    }));

    res.json(payload);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch students', error: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update student', error: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    await StudyLog.deleteMany({ studentId: req.params.id });
    res.json({ message: 'Student and related logs deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete student', error: error.message });
  }
};

exports.incrementCompleted = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    student.completedChapters = Math.min(student.totalChapters, student.completedChapters + 1);
    await student.save();

    res.json(student);
  } catch (error) {
    res.status(400).json({ message: 'Failed to increment chapters', error: error.message });
  }
};

exports.getInactiveStudentsToday = async (_req, res) => {
  try {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    const activeStudentIds = await StudyLog.distinct('studentId', {
      date: { $gte: start, $lt: end }
    });

    const inactiveStudents = await Student.find({ _id: { $nin: activeStudentIds } });
    res.json(inactiveStudents);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get inactive students', error: error.message });
  }
};
