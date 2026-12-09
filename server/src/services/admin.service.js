import db from "../config/db.js";
import {
  findStudentByUserId,
  deleteStudentByUserId,
  unmarkStudentRegistered,
} from "../models/students/Student.model.js";
import { findUserById, deleteUserById } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import {
  findFacultyByUserId,
  deleteFacultyByUserId,
  unmarkFacultyRegistered,
} from "../models/faculty/Faculty.model.js";

export const deleteRegisteredStudent = async (userId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const user = await findUserById(userId, connection);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const student = await findStudentByUserId(userId, connection);
    if (!student) {
      throw new ApiError(404, "Student profile not found");
    }

    const { student_id } = student;

    await deleteStudentByUserId(userId, connection);
    await deleteUserById(userId, connection);
    await unmarkStudentRegistered(student_id, connection);

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const deleteRegisteredFaculty = async (userId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const user = await findUserById(userId, connection);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const faculty = await findFacultyByUserId(userId, connection);
    if (!faculty) {
      throw new ApiError(404, "Faculty profile not found");
    }

    const { faculty_id } = faculty;

    await deleteFacultyByUserId(userId, connection);
    await deleteUserById(userId, connection);
    await unmarkFacultyRegistered(faculty_id, connection);

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
