import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

export async function overview(_req, res) {
  const [students, courses, enrollments] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Course.countDocuments(),
    Enrollment.countDocuments()
  ]);
  res.json({ students, courses, enrollments });
}

export async function createCourse(req, res) {
  const { title, category, description, level, duration } = req.body;
  if (!title?.trim() || !category?.trim() || !description?.trim()) {
    return res.status(400).json({ message: "Title, category and description are required." });
  }
  const course = await Course.create({
    title: title.trim(), category: category.trim(), description: description.trim(),
    level, duration, createdBy: req.user._id
  });
  res.status(201).json(course);
}

export async function deleteCourse(req, res) {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  await Enrollment.deleteMany({ course: course._id });
  res.json({ message: "Course deleted." });
}

export async function listStudents(_req, res) {
  const students = await User.find({ role: "student" }).select("name email createdAt").sort({ createdAt: -1 });
  res.json(students);
}
