const Project = require("../models/Project");
const Task = require("../models/Task");

const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, dueDate } = req.body;
    const project = await Project.findById(projectId);

    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only project admin can assign tasks" });
    }
    if (!project.members.some((id) => id.toString() === assignedTo)) {
      return res.status(400).json({ message: "Assignee is not part of this project" });
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignedTo,
      assignedBy: req.user._id,
      dueDate
    });

    const populated = await task.populate([
      { path: "project", select: "name" },
      { path: "assignedTo", select: "name email" },
      { path: "assignedBy", select: "name email" }
    ]);
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate("project", "name")
      .populate("assignedBy", "name email")
      .sort({ dueDate: 1 });
    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getAdminTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedBy: req.user._id })
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only assigned member can update task status" });
    }

    task.status = status;
    await task.save();

    const populated = await task.populate(["project", "assignedTo", "assignedBy"]);
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { createTask, getMyTasks, getAdminTasks, updateTaskStatus };
