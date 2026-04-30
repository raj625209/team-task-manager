const express = require("express");
const { body, param } = require("express-validator");
const {
  createProject,
  getProjects,
  addMember,
  removeMember
} = require("../controllers/projectController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router.get("/", getProjects);

router.post(
  "/",
  [authorizeRoles("admin"), body("name").notEmpty().withMessage("Project name is required")],
  validateRequest,
  createProject
);

router.post(
  "/:projectId/members",
  [
    authorizeRoles("admin"),
    param("projectId").isMongoId().withMessage("Invalid project id"),
    body("email").isEmail().withMessage("Valid member email is required")
  ],
  validateRequest,
  addMember
);

router.delete(
  "/:projectId/members/:memberId",
  [
    authorizeRoles("admin"),
    param("projectId").isMongoId().withMessage("Invalid project id"),
    param("memberId").isMongoId().withMessage("Invalid member id")
  ],
  validateRequest,
  removeMember
);

module.exports = router;
