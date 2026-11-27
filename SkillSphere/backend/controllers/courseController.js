import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

export async function listCourses(_req, res) {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
}

export async function getCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found." });
  res.json(course);
}

export async function enroll(req, res) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found." });
    const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
    res.status(201).json({ message: "You are enrolled!", enrollment });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You are already enrolled in this course." });
    res.status(500).json({ message: "Enrollment failed." });
  }
}

export async function myCourses(req, res) {
  const rows = await Enrollment.find({ student: req.user._id }).populate("course");
  res.json(rows);
}
