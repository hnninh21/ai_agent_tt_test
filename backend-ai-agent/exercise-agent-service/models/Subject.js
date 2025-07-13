const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    chapters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Chapter',
      },
    ],
    resources: [
      {
        fileName: String,
        fileUrl: String,
        fileType: {
          type: String,
          enum: ['doc', 'docx', 'pdf', 'txt'],
        },
      },
    ],
    roadmap: [
      {
        chapter: String,
        startDate: String,
        endDate: String,
        tasks: [String],
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Subject', SubjectSchema);