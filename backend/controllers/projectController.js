const Project = require("../models/Project");
const User = require("../models/User");

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.create({
      name,
      description,
      admin: req.user._id,
      members: [req.user._id]
    });
    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const query =
      req.user.role === "admin"
        ? { admin: req.user._id }
        : { members: req.user._id };

    const projects = await Project.find(query)
      .populate("admin", "name email")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const addMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only project admin can add members" });
    }

    const member = await User.findOne({ email });
    if (!member) return res.status(404).json({ message: "User not found" });
    if (member.role !== "member") {
      return res.status(400).json({ message: "Only users with member role can be added" });
    }

    if (!project.members.includes(member._id)) {
      project.members.push(member._id);
      await project.save();
    }

    const populated = await project.populate("members", "name email role");
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const project = await Project.findById(projectId);

    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only project admin can remove members" });
    }
    if (memberId === req.user._id.toString()) {
      return res.status(400).json({ message: "Admin cannot remove self" });
    }

    project.members = project.members.filter((id) => id.toString() !== memberId);
    await project.save();
    const populated = await project.populate("members", "name email role");
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { createProject, getProjects, addMember, removeMember };
