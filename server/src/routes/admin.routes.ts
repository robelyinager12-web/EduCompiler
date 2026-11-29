import { Router } from "express";
import {
  adminCreateExerciseHandler,
  adminDeleteExerciseHandler,
  adminGetExerciseById,
  adminGetExercises,
  adminUpdateExerciseHandler,
} from "../controllers/exercise.controller";
import { getConceptsHandler } from "../controllers/concept.controller";
import { broadcastNotificationHandler } from "../controllers/notification.controller";
import { getStatsHandler } from "../controllers/stats.controller";
import {
  deleteManagedUserHandler,
  deleteStudentHandler,
  getManagedUsers,
  getStudents,
  updateLearnerRoleHandler,
} from "../controllers/user.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import { idParamSchema } from "../validators/common.validator";
import { exerciseBodySchema } from "../validators/exercise.validator";
import { notificationBroadcastSchema } from "../validators/notification.validator";
import { learnerRoleSchema } from "../validators/user.validator";

const adminRouter = Router();

// Everything below needs a logged-in ADMIN.
adminRouter.use(requireAuth, requireRole("ADMIN"));

adminRouter.get("/stats", getStatsHandler);
adminRouter.get("/concepts", getConceptsHandler);

adminRouter.get("/students", getStudents);
adminRouter.delete("/students/:id", validate(idParamSchema, "params"), deleteStudentHandler);
adminRouter.get("/users", getManagedUsers);
adminRouter.patch(
  "/users/:id/role",
  validate(idParamSchema, "params"),
  validate(learnerRoleSchema),
  updateLearnerRoleHandler,
);
adminRouter.delete("/users/:id", validate(idParamSchema, "params"), deleteManagedUserHandler);
adminRouter.post(
  "/notifications",
  validate(notificationBroadcastSchema),
  broadcastNotificationHandler,
);

adminRouter.get("/exercises", adminGetExercises);
adminRouter.get("/exercises/:id", validate(idParamSchema, "params"), adminGetExerciseById);
adminRouter.post("/exercises", validate(exerciseBodySchema), adminCreateExerciseHandler);
adminRouter.put(
  "/exercises/:id",
  validate(idParamSchema, "params"),
  validate(exerciseBodySchema),
  adminUpdateExerciseHandler,
);
adminRouter.delete("/exercises/:id", validate(idParamSchema, "params"), adminDeleteExerciseHandler);

export default adminRouter;
