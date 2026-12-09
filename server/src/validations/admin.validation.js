import { z } from "zod";

const nonEmptyText = (message) => z.string().trim().min(1, message);

export const adminUserSchema = z
  .object({
    name: nonEmptyText("Name is required"),
    email: z.string().trim().email("Invalid email format"),
    role: z.enum(["student", "faculty"], {
      message: "Role must be student or faculty",
    }),
    student_id: nonEmptyText("Student ID is required").optional(),
    faculty_id: nonEmptyText("Faculty ID is required").optional(),
    semester: z.union([z.string(), z.number()]).optional(),
    branch: z.string().optional(),
    department: z.string().optional(),
    designation: z.string().optional(),
  })
  .superRefine((payload, context) => {
    if (payload.role === "student" && !payload.student_id) {
      context.addIssue({
        code: "custom",
        path: ["student_id"],
        message: "Student ID is required for students",
      });
    }

    if (payload.role === "faculty" && !payload.faculty_id) {
      context.addIssue({
        code: "custom",
        path: ["faculty_id"],
        message: "Faculty ID is required for faculty",
      });
    }
  });

export const adminNoticeSchema = z.object({
  title: nonEmptyText("Title is required"),
  content: nonEmptyText("Content is required"),
  // The controller intentionally falls back to "all" for other values.
  target: z.string().trim().optional(),
});

export const rejectResultSchema = z.object({
  reason: nonEmptyText("Reason is required"),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Invalid email format"),
  password: nonEmptyText("Password is required"),
});
