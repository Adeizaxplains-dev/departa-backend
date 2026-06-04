const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      uppercase: true,
      trim: true,
      // e.g. CSC202, MTH101
    },
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    university: {
      type: String,
      trim: true,
      default: 'All Universities', // Courses can be cross-university
    },
    level: {
      type: String,
      enum: ['100 Level', '200 Level', '300 Level', '400 Level', '500 Level', 'Postgraduate'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    studentsCount: { type: Number, default: 0 },
    materialsCount: { type: Number, default: 0 },
    discussionsCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Index for fast search
courseSchema.index({ courseCode: 1, department: 1 });
courseSchema.index({ title: 'text', courseCode: 'text', department: 'text' });

module.exports = mongoose.model('Course', courseSchema);
