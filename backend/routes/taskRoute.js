const express = require("express");
const mongoose = require("mongoose");
const authorization = require("../middleware/auth");
const Tasks = require("../schema/taskSchema.js");
const User = require("../schema/userSchema.js");

const taskRoute = express.Router();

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
    const { status, dueDate } = req.body;
    const id = req.params.id;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    // Check task existence and ownership
    const taskExist = await Tasks.findOne({
      _id: id,
      userId: req.userId,
    });
    if (!taskExist) {
      console.log("Task does not exist");
      return res.status(404).json({ message: "Task not found" });
    }

    // Prepare fields for partial update
    const updateData = {};
    if (Object.hasOwn(req.body, "status")) {
      updateData.status = status;
      if (status == "Completed") updateData.completedAt = new Date();
      else updateData.completedAt = null;
    }
    if (Object.hasOwn(req.body, "dueDate")) {
      updateData.dueDate = dueDate;
    }

    // Prevent empty updates
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    // Update only the authenticated user's task
    const updatedTask = await Tasks.findOneAndUpdate(
      { _id: id, userId: req.userId },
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

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.category) filter.category = req.query.category;

    const taskExist = await Tasks.find(filter);
    if (taskExist.length === 0) {
      return res.status(200).json({
        message: "No tasks added for this user",
        result: [],
      });
    }

    console.log("Task list for the user is shared");
    return res.status(200).json({ result: taskExist });
  } catch (error) {
    console.log("Read task error: ", error);
    return res.status(500).json({ message: "Read task error: ", error });
  }
});

taskRoute.get("/viewtask/:id", authorization, async (req, res) => {
  try {
    const id = req.params.id;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const taskExist = await Tasks.findOne({ _id: id, userId: req.userId });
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
    await Tasks.updateOne(
      { _id: id, userId: req.userId },
      { $set: { isDeleted: true } },
    );
    console.log("Task deleted");
    return res.status(204).json({ message: "Task deleted" });
  } catch (error) {
    console.log("Delete task error: ", error);
    return res.status(500).json({ message: "Delete task error: ", error });
  }
});

module.exports = taskRoute;
