const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subjects: [{ type: String, trim: true }],
    totalChapters: { type: Number, required: true, min: 1 },
    completedChapters: { type: Number, default: 0, min: 0 }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

studentSchema.virtual('progressPercent').get(function progressPercent() {
  if (!this.totalChapters || this.totalChapters <= 0) return 0;
  return Math.min(100, Math.round((this.completedChapters / this.totalChapters) * 100));
});

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);
