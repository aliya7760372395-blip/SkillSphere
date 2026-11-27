
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import PDFDocument from "pdfkit";
import crypto from "crypto";

// Check which main materials are available in a course
function getRequiredMaterials(course) {
  const materials = [];

  if (course.videoUrl) {
    materials.push("video");
  }

  if (course.pdfUrl) {
    materials.push("pdf");
  }

  return materials;
}

// Calculate progress using completed main materials
function updateMaterialProgress(enrollment, requiredMaterials) {
  const completed = enrollment.completedMaterials || [];

  const completedCount = requiredMaterials.filter((material) =>
    completed.includes(material)
  ).length;

  enrollment.progress = requiredMaterials.length
    ? Math.round((completedCount / requiredMaterials.length) * 100)
    : 0;

  if (
    requiredMaterials.length > 0 &&
    completedCount === requiredMaterials.length
  ) {
    enrollment.completedAt ||= new Date();

    enrollment.certificateId ||= 
      "SS-" + crypto.randomBytes(6).toString("hex").toUpperCase();
  } else {
    enrollment.completedAt = null;
    enrollment.certificateId = null;
  }
}

// Enroll student in a course
export async function enrollCourse(req, res) {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        message: "Course ID is required"
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    const existing = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    });

    if (existing) {
      return res.status(400).json({
        message: "Already enrolled in this course",
        enrollment: existing
      });
    }

    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: courseId,
      progress: 0,
      completedLessons: [],
      completedMaterials: [],
      certificateId: null,
      completedAt: null
    });

    return res.status(201).json({
      message: "Enrollment successful",
      enrollment
    });

  } catch (error) {
    console.error("Enroll course error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
}

// Get logged-in student's enrollments
export async function getMyEnrollments(req, res) {
  try {
    const enrollments = await Enrollment.find({
      student: req.user.id
    })
      .populate("course")
      .sort({ createdAt: -1 });

    return res.status(200).json(enrollments);

  } catch (error) {
    console.error("Get enrollments error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
}

// Mark the main video or PDF as completed
export async function completeMaterial(req, res) {
  try {
    const { courseId, materialType } = req.params;

    if (!["video", "pdf"].includes(materialType)) {
      return res.status(400).json({
        message: "Invalid material type"
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    const materialUrl =
      materialType === "video"
        ? course.videoUrl
        : course.pdfUrl;

    if (!materialUrl) {
      return res.status(400).json({
        message: `${materialType.toUpperCase()} is not available for this course`
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    });

    if (!enrollment) {
      return res.status(403).json({
        message: "Please enroll in this course first"
      });
    }

    if (!Array.isArray(enrollment.completedMaterials)) {
      enrollment.completedMaterials = [];
    }

    // Avoid adding the same material more than once
    if (!enrollment.completedMaterials.includes(materialType)) {
      enrollment.completedMaterials.push(materialType);
    }

    const requiredMaterials = getRequiredMaterials(course);

    updateMaterialProgress(enrollment, requiredMaterials);

    await enrollment.save();

    return res.status(200).json({
      message: `${materialType.toUpperCase()} marked as completed`,
      enrollment,
      progress: enrollment.progress,
      certificateAvailable:
        enrollment.progress === 100 && !!enrollment.certificateId
    });

  } catch (error) {
    console.error("Complete material error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
}

// Manual progress updates are disabled.
// Progress is calculated from completed video and PDF materials.
export async function updateProgress(req, res) {
  return res.status(400).json({
    message: "Progress is automatically calculated when you complete the course video and PDF."
  });
}

// Keep lesson completion available for existing lesson routes.
// Lessons do not control certificate eligibility.
export async function completeLesson(req, res) {
  try {
    const { courseId, lessonId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    const lessons = Array.isArray(course.lessons)
      ? course.lessons
      : [];

    const validLesson = lessons.some((lesson, index) => {
      const id = String(lesson._id || lesson.id || index);
      return id === String(lessonId);
    });

    if (!validLesson) {
      return res.status(404).json({
        message: "Lesson not found"
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    });

    if (!enrollment) {
      return res.status(403).json({
        message: "Please enroll in this course first"
      });
    }

    if (!Array.isArray(enrollment.completedLessons)) {
      enrollment.completedLessons = [];
    }

    if (!enrollment.completedLessons.includes(String(lessonId))) {
      enrollment.completedLessons.push(String(lessonId));
    }

    await enrollment.save();

    return res.status(200).json({
      message: "Lesson completed successfully",
      enrollment,
      progress: enrollment.progress,
      certificateAvailable:
        enrollment.progress === 100 && !!enrollment.certificateId
    });

  } catch (error) {
    console.error("Complete lesson error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
}

// Download course completion certificate
export async function downloadCertificate(req, res) {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.params.courseId
    })
      .populate("student")
      .populate("course");

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found"
      });
    }

    const requiredMaterials = getRequiredMaterials(enrollment.course);

    const completedMaterials = enrollment.completedMaterials || [];

    const allMaterialsCompleted =
      requiredMaterials.length > 0 &&
      requiredMaterials.every((material) =>
        completedMaterials.includes(material)
      );

    if (!allMaterialsCompleted) {
      return res.status(403).json({
        message: "Complete both the course video and PDF to get your certificate."
      });
    }

    // Ensure certificate details exist
    updateMaterialProgress(enrollment, requiredMaterials);

    await enrollment.save();

    const studentName =
      enrollment.student?.name ||
      enrollment.student?.fullName ||
      "Student";

    const courseName =
      enrollment.course?.title ||
      enrollment.course?.name ||
      "Online Course";

    const completionDate = enrollment.completedAt
      ? new Date(enrollment.completedAt).toLocaleDateString("en-IN")
      : new Date().toLocaleDateString("en-IN");

    const certificateId = enrollment.certificateId;

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="SkillSphere-Certificate.pdf"'
    );

    const doc = new PDFDocument({
      layout: "landscape",
      size: "A4",
      margin: 35
    });

    doc.pipe(res);

    const width = 842;
    const height = 595;

    // Background
    doc.rect(0, 0, width, height)
      .fill("#fffdf7");

    // Outer gold border
    doc.lineWidth(8)
      .strokeColor("#c49a35")
      .rect(18, 18, width - 36, height - 36)
      .stroke();

    // Inner border
    doc.lineWidth(1.5)
      .strokeColor("#9d7624")
      .rect(30, 30, width - 60, height - 60)
      .stroke();

    // Brand
    doc.fillColor("#17365d")
      .fontSize(30)
      .font("Helvetica-Bold")
      .text("SkillSphere", 0, 65, {
        align: "center"
      });

    doc.fillColor("#a37b28")
      .fontSize(12)
      .font("Helvetica")
      .text("LEARN. GROW. ACHIEVE.", 0, 103, {
        align: "center",
        characterSpacing: 2
      });

    // Certificate heading
    doc.fillColor("#17365d")
      .fontSize(32)
      .font("Times-Bold")
      .text("CERTIFICATE", 0, 150, {
        align: "center"
      });

    doc.fillColor("#a37b28")
      .fontSize(18)
      .font("Times-Roman")
      .text("OF COMPLETION", 0, 190, {
        align: "center",
        characterSpacing: 2
      });

    // Description
    doc.fillColor("#555555")
      .fontSize(14)
      .font("Helvetica")
      .text("This certificate is proudly presented to", 0, 235, {
        align: "center"
      });

    // Student name
    doc.fillColor("#17365d")
      .fontSize(29)
      .font("Times-Bold")
      .text(studentName, 75, 270, {
        align: "center",
        width: 692
      });

    // Divider
    doc.moveTo(220, 312)
      .lineTo(622, 312)
      .lineWidth(1.5)
      .strokeColor("#c49a35")
      .stroke();

    // Course details
    doc.fillColor("#555555")
      .fontSize(14)
      .font("Helvetica")
      .text("For successfully completing the course", 0, 330, {
        align: "center"
      });

    doc.fillColor("#17365d")
      .fontSize(22)
      .font("Helvetica-Bold")
      .text(courseName, 75, 360, {
        align: "center",
        width: 692
      });

    // Completion date and certificate ID
    doc.fillColor("#555555")
      .fontSize(11)
      .font("Helvetica")
      .text(`Completion Date: ${completionDate}`, 85, 455);

    doc.text(`Certificate ID: ${certificateId}`, 85, 475);

    // Signature
    doc.moveTo(590, 455)
      .lineTo(755, 455)
      .lineWidth(1)
      .strokeColor("#9d7624")
      .stroke();

    doc.fillColor("#17365d")
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("SkillSphere", 590, 463, {
        width: 165,
        align: "center"
      });

    doc.fillColor("#555555")
      .fontSize(9)
      .font("Helvetica")
      .text("Authorized Platform", 590, 480, {
        width: 165,
        align: "center"
      });

    doc.end();

  } catch (error) {
    console.error("Certificate error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Unable to generate certificate"
      });
    }
  }
}
