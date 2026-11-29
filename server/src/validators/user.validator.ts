import { z } from "zod";

export const learnerRoleSchema = z.object({
  role: z.enum(["STUDENT", "TEACHER"]),
});

export type LearnerRoleInput = z.infer<typeof learnerRoleSchema>;
