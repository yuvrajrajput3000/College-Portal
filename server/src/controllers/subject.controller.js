import db from "../config/db.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

export const getSubjectsByCourse = async (req, res) => {
  try {
    const { course_type, course, branch, year, semester } = req.query;

    if (!branch || !semester) {
      return errorResponse(res, "branch and semester are required", 400);
    }

    const conditions = ["1=1"];
    const params     = [];

    if (course_type) { conditions.push("course_type = ?"); params.push(course_type); }
    if (course)      { conditions.push("course = ?");      params.push(course); }
    if (branch)      { conditions.push("branch = ?");      params.push(branch); }
    if (year)        { conditions.push("year = ?");        params.push(Number(year)); }
    if (semester)    { conditions.push("semester = ?");    params.push(Number(semester)); }

    const [subjects] = await db.query(
      `SELECT id, subject_code, subject_name, credits, max_marks
       FROM   subjects
       WHERE  ${conditions.join(" AND ")}
       ORDER  BY subject_code ASC`,
      params
    );

    if (subjects.length === 0) {
      return errorResponse(res, "No subjects found for the given filters", 404);
    }

    return successResponse(
      res,
      { subjects, total: subjects.length },
      "Subjects fetched successfully"
    );
  } catch (err) {
    console.error("[getSubjectsByCourse]", err.message);
    return errorResponse(res, "Internal server error", 500);
  }
};