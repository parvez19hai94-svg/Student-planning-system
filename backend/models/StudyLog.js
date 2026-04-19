const mongoose = require('mongoose');

const studyLogSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    date: { type: Date, required: true },
    subject: { type: String, required: true, trim: true },
    hoursStudied: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudyLog', studyLogSchema);
