const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    fileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'video', 'image', 'other'],
      required: true,
    },
    fileSize: {
      type: Number, // in bytes
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    courseCode: {
      type: String,
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      trim: true,
    },
    university: {
      type: String,
      trim: true,
      default: 'General',
    },
    level: {
      type: String,
      enum: ['100 Level', '200 Level', '300 Level', '400 Level', '500 Level', 'General'],
      default: 'General',
    },
    materialType: {
      type: String,
      enum: ['Lecture Note', 'Past Question', 'Assignment', 'Textbook', 'Tutorial', 'Research', 'Other'],
      required: true,
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    downloads: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likesCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false }, // Lecturer verified
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Text search index
materialSchema.index({ title: 'text', description: 'text', courseCode: 'text', tags: 'text' });
materialSchema.index({ department: 1, level: 1 });
materialSchema.index({ downloads: -1 }); // For popular materials

module.exports = mongoose.model('Material', materialSchema);
