import express from 'express'
import { verifyJwt } from '../middleware/auth.middleware.js';
import { getArchivedProjects, getProjectById, getProjects , createProject , updateProject,archiveProject,restoreProject, addProjectMember,removeProjectMember,} from '../controllers/project.controller.js';
import { managerOnly } from '../middleware/manager.middleware.js';
import { createTask, getProjectTasks } from '../controllers/task.controller.js';

const router = express.Router();

router.use(verifyJwt)
router.get("/archived",managerOnly,getArchivedProjects)

router.get("/",getProjects)
router.get("/:id",getProjectById)

router.post("/:projectId/tasks", createTask);
router.get("/:projectId/tasks", getProjectTasks);

router.use(managerOnly)

router.post("/", createProject);
router.patch("/:id", updateProject);
router.patch("/:id/archive", archiveProject);
router.patch("/:id/restore", restoreProject);

router.post("/:id/members", addProjectMember);
router.delete("/:id/members/:userId", removeProjectMember);

export default router;
