import { z } from "zod";

const nonEmptyText = (message) => z.string().trim().min(1, message);
const numericValue = z.union([
  z.number().finite(),
  z.string().trim().regex(/^\d+$/, "Must be numeric"),
]);

export const facultyDraftSchema = z.object({
  batch_id: z.union([z.string().trim().min(1), z.number().finite()]).nullable().optional(),
  course_type: nonEmptyText("Course type is required"),
  course: nonEmptyText("Course is required"),
  branch: nonEmptyText("Branch is required"),
  year: numericValue,
  semester: numericValue,
  // The controller intentionally filters incomplete/invalid entries itself.
  marks: z.array(z.unknown(), { message: "Marks must be an array" }),
});
