
import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },

  category: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    required: true,
    maxlength: 1200
  },

  level: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced"],
    default: "Beginner"
  },

  duration: {
    type: String,
    default: "4 weeks"
  },

  // Main Course Video
  videoUrl: {
    type: String,
    default: ""
  },

  // Main Course PDF
  pdfUrl: {
    type: String,
    default: ""
  },

  // Additional Course Lessons
  lessons: [
    {
      title: String,

      type: {
        type: String,
        enum: ["video", "pdf", "text"],
        default: "text"
      },

      content: String,
      videoUrl: String,
      pdfUrl: String,
      duration: String
    }
  ],

  // Additional Study Materials
  materials: [
    {
      title: String,
      url: String
    }
  ],

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }

}, { timestamps: true });

export default mongoose.model("Course", courseSchema);
