const Task = require("../models/Task");

const getDashboardStats = async (req, res) => {
  try {
    const query = req.user.role === "admin" ? { assignedBy: req.user._id } : { assignedTo: req.user._id };
    const tasks = await Task.find(query);
    const now = new Date();

    const total = tasks.length;
    const completed = tasks.filter((task) => task.status === "completed").length;
    const overdue = tasks.filter((task) => task.status !== "completed" && task.dueDate < now).length;
    const pending = tasks.filter((task) => task.status === "pending").length;
    const inProgress = tasks.filter((task) => task.status === "in-progress").length;

    return res.json({ total, completed, overdue, pending, inProgress });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };
