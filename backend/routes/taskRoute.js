const express = require("express");
const mongoose = require("mongoose");
const authorization = require("../middleware/auth");
const Tasks = require("../schema/taskSchema.js");
const User = require("../schema/userSchema.js");

const taskRoute = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

taskRoute.post("/addtasks", authorization, async (req, res) => {
  try {
    const { taskName, taskDescription, status, priority, dueDate, category } =
      req.body;

    const newtask = new Tasks({
      taskName,
      taskDescription,
      status,
      priority,
      dueDate,
      category,
      userId: req.userId,
    });

    await newtask.save();
    console.log("Tasks created");
    res.status(201).json({ message: newtask });
  } catch (error) {
    console.log("Task creation error: ", error);
    res.status(500).json({ message: "Creation error: ", error });
  }
});

taskRoute.patch("/updatetasks/:id", authorization, async (req, res) => {
  try {
    const { taskName, taskDescription, status, priority, dueDate, category } =
      req.body;
    const id = req.params.id;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    // Check task existence and ownership
    const taskExist = await Tasks.findOne({
      _id: id,
      userId: req.userId,
      isDeleted: false,
    });
    if (!taskExist) {
      console.log("Task does not exist");
      return res.status(404).json({ message: "Task not found" });
    }

    // Prepare fields for partial update
    const updateData = {};
    if (Object.hasOwn(req.body, "taskName")) {
      updateData.taskName = taskName;
    }
    if (Object.hasOwn(req.body, "taskDescription")) {
      updateData.taskDescription = taskDescription;
    }
    if (Object.hasOwn(req.body, "status")) {
      updateData.status = status;
      if (status == "Completed") updateData.completedAt = new Date();
      else updateData.completedAt = null;
    }
    if (Object.hasOwn(req.body, "priority")) {
      updateData.priority = priority;
    }
    if (Object.hasOwn(req.body, "category")) {
      updateData.category = category;
    }
    if (Object.hasOwn(req.body, "dueDate")) {
      updateData.dueDate = dueDate || null;
    }

    // Prevent empty updates
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    // Update only the authenticated user's task
    const updatedTask = await Tasks.findOneAndUpdate(
      { _id: id, userId: req.userId, isDeleted: false },
      { $set: updateData }, //$set: Updates only the specified fields.
      {
        new: true, //new: true: Returns the updated document
        runValidators: true, //runValidators: true: Runs schema validators, including enum validation
      },
    );
    console.log("Task entry updated successfully");
    return res.status(200).json({ message: updatedTask });
  } catch (error) {
    console.log("Update task error: ", error);
    return res.status(500).json({ message: "Update task error: ", error });
  }
});

taskRoute.get("/alltasks", authorization, async (req, res) => {
  try {
    const filter = {
      userId: req.userId,
      isDeleted: false,
    };

    if (req.query.status) {
      const statuses = String(req.query.status)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (statuses.length === 1) {
        filter.status = statuses[0];
      } else if (statuses.length > 1) {
        filter.status = { $in: statuses };
      }
    }
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.category) filter.category = req.query.category;

    const search = req.query.search ? String(req.query.search).trim() : "";
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ taskName: regex }, { taskDescription: regex }];
    }

    const rawPage = Number.parseInt(req.query.page, 10);
    const rawLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10;

    const total = await Tasks.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const taskExist = await Tasks.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      result: taskExist,
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.log("Read task error: ", error);
    return res.status(500).json({ message: "Read task error: ", error });
  }
});

taskRoute.get("/stats", authorization, async (req, res) => {
  try {
    const [stats] = await Tasks.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.userId),
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          inProgress: {
            $sum: { $cond: [{ $eq: ["$status", "In-Progress"] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
          },
          highPriority: {
            $sum: {
              $cond: [{ $in: ["$priority", ["High", "Critical"]] }, 1, 0],
            },
          },
        },
      },
    ]);

    return res.status(200).json({
      stats: stats
        ? {
            total: stats.total,
            inProgress: stats.inProgress,
            completed: stats.completed,
            highPriority: stats.highPriority,
          }
        : { total: 0, inProgress: 0, completed: 0, highPriority: 0 },
    });
  } catch (error) {
    console.log("Stats error: ", error);
    return res.status(500).json({ message: "Stats error", error });
  }
});

taskRoute.get("/viewtask/:id", authorization, async (req, res) => {
  try {
    const id = req.params.id;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const taskExist = await Tasks.findOne({
      _id: id,
      userId: req.userId,
      isDeleted: false,
    });
    if (!taskExist) {
      return res.status(404).json({
        message: "Task not found",
      });
    }
    return res.status(200).json({
      message: "Task details are shared",
      task: taskExist,
    });
  } catch (error) {
    console.log("Read one task error: ", error);
    return res.status(500).json({ message: "Read one task error: ", error });
  }
});

taskRoute.delete("/deletetask/:id", authorization, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    const result = await Tasks.updateOne(
      { _id: id, userId: req.userId, isDeleted: false },
      { $set: { isDeleted: true } },
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Task not found" });
    }
    console.log("Task deleted");
    return res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    console.log("Delete task error: ", error);
    return res.status(500).json({ message: "Delete task error: ", error });
  }
});

module.exports = taskRoute;
