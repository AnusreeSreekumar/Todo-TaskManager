const mongoose = require("mongoose");

const taskSchema = mongoose.Schema(
  {
    // taskId: { type: },
    taskName: { type: String, required: true },
    taskDescription: { type: String },

    status: {
      type: String,
      enum: ["Todo", "In-Progress", "Completed", "Rejected"],
      default: "Todo",
    },

    priority: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Low",
    },

    dueDate: { type: Date },

    completedAt: { type: Date },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    category: {
      type: String,
      enum: ["Personal", "Professional"],
      default: "Personal",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Tasks = mongoose.model("tasks", taskSchema);

module.exports = Tasks;
