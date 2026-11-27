
import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    // Student details
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Course details
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    // Course completion percentage
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    // Completed individual lessons
    completedLessons: {
      type: [String],
      default: []
    },

    // Completed main course materials
    // video and pdf
    completedMaterials: {
      type: [String],
      default: []
    },

    // Unique certificate number
    certificateId: {
      type: String,
      default: null
    },

    // Course completion date
    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate course enrollment
enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true }
);

const Enrollment = mongoose.model(
  "Enrollment",
  enrollmentSchema
);

export default Enrollment;
