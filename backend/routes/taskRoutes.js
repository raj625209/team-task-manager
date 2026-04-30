const express = require("express");
const { body, param } = require("express-validator");
const {
  createTask,
  getMyTasks,
  getAdminTasks,
  updateTaskStatus
} = require("../controllers/taskController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router.get("/my", authorizeRoles("member"), getMyTasks);
router.get("/assigned-by-me", authorizeRoles("admin"), getAdminTasks);

router.post(
  "/",
  [
    authorizeRoles("admin"),
    body("title").notEmpty().withMessage("Task title is required"),
    body("projectId").isMongoId().withMessage("Valid project id is required"),
    body("assignedTo").isMongoId().withMessage("Valid assignee id is required"),
    body("dueDate").isISO8601().withMessage("Valid due date is required")
  ],
  validateRequest,
  createTask
);

router.patch(
  "/:taskId/status",
  [
    authorizeRoles("member"),
    param("taskId").isMongoId().withMessage("Invalid task id"),
    body("status").isIn(["pending", "in-progress", "completed"]).withMessage("Invalid status")
  ],
  validateRequest,
  updateTaskStatus
);

module.exports = router;
