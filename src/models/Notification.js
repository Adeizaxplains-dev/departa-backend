const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: [
        'new_reply',        // Someone replied to your discussion
        'discussion_like',  // Someone liked your discussion
        'material_upload',  // New material in your course
        'new_discussion',   // New discussion in your course
        'follow',           // Someone followed you
        'mention',          // Someone mentioned you
        'material_like',    // Someone liked your material
      ],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    link: {
      type: String, // Frontend URL to navigate to
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
