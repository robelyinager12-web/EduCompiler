import {
  deleteManagedUser,
  deleteStudent,
  listManagedUsers,
  listStudents,
  updateLearnerRole,
} from "../services/user.service";
import { asyncHandler } from "../utils/asyncHandler";
import { currentUser } from "../utils/currentUser";
import { parsePaging } from "../utils/paging";
import type { LearnerRoleInput } from "../validators/user.validator";

export const getStudents = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await listStudents(parsePaging(req.query)) });
});

export const deleteStudentHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await deleteStudent(String(req.params.id)) });
});

export const getManagedUsers = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await listManagedUsers(parsePaging(req.query)) });
});

export const updateLearnerRoleHandler = asyncHandler(async (req, res) => {
  const { role } = req.body as LearnerRoleInput;
  res.json({
    success: true,
    data: await updateLearnerRole(String(req.params.id), role, currentUser(req).id),
  });
});

export const deleteManagedUserHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await deleteManagedUser(String(req.params.id)) });
});
