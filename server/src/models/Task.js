import mongoose from 'mongoose';

// Mongoose uses this schema to validate and store each task in MongoDB.
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    category: {
      type: String,
      enum: ['Personal', 'Work', 'Health', 'Learning', 'Other'],
      default: 'Personal',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// This index helps MongoDB sort active/completed tasks and due dates quickly.
taskSchema.index({ completed: 1, dueDate: 1, createdAt: -1 });

export default mongoose.model('Task', taskSchema);
