const mongoose = require('mongoose');

const replySchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Reply content is required'],
      maxlength: [2000, 'Reply cannot exceed 2000 characters'],
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likesCount: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false }, // Lecturers can pin best answers
  },
  { timestamps: true }
);

const discussionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Discussion title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Discussion content is required'],
      maxlength: [5000, 'Content cannot exceed 5000 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null, // Discussion can exist outside a specific course
    },
    courseCode: {
      type: String,
      trim: true,
      uppercase: true,
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    category: {
      type: String,
      enum: ['Computer Science', 'Mathematics', 'Chemistry', 'Physics', 'Engineering', 'Medicine', 'Law', 'Business', 'Arts', 'General'],
      default: 'General',
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likesCount: { type: Number, default: 0 },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    replies: [replySchema],
    repliesCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    isTrending: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Text index for search
discussionSchema.index({ title: 'text', content: 'text', tags: 'text' });
discussionSchema.index({ category: 1, createdAt: -1 });
discussionSchema.index({ likesCount: -1, repliesCount: -1 }); // For trending

module.exports = mongoose.model('Discussion', discussionSchema);
