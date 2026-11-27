
import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  CheckCircle2
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";

// Get course ID
const getCourseId = (course) =>
  course?._id || course?.id || course?.courseId;

// Handle different API response formats
const getEnrollmentsArray = (data) => {
  if (Array.isArray(data)) return data;

  return (
    data?.enrollments ||
    data?.courses ||
    data?.results ||
    data?.items ||
    data?.data?.enrollments ||
    []
  );
};

// Get course details from enrollment
const getCourse = (enrollment) => {
  return enrollment?.course || enrollment?.courseId || enrollment;
};

// Course Image
const getCourseImage = (course) => {
  const title = (
    (course?.title || "") + " " +
    (course?.category || "")
  ).toLowerCase();

  const base =
    "http://localhost:5000/uploads/img%20for%20courses/";

  const images = [
    { keywords: ["artificial intelligence"], file: "AI%20image.png" },
    { keywords: ["android"], file: "android-app-development.png" },
    { keywords: ["blockchain"], file: "blockchain-development.png" },
    { keywords: ["cloud"], file: "cloud-computing.png" },
    { keywords: ["cyber security", "cybersecurity"], file: "cyber-security.png" },
    { keywords: ["data analytics", "data analysis"], file: "data-analytics.png" },
    { keywords: ["devops"], file: "devops-with-docker.png" },
    { keywords: ["digital marketing"], file: "digital-marketing.png" },
    { keywords: ["game development", "unity"], file: "game-development-unity.png" },
    { keywords: ["ios"], file: "iOS-app-development.png" },
    { keywords: ["java"], file: "java-programming.png" },
    { keywords: ["mern"], file: "MERN.png" },
    { keywords: ["python"], file: "python-img.png" },
    { keywords: ["react"], file: "React-js.png" },
    { keywords: ["sql", "database"], file: "SQL-and-Database-Management.png" },
    { keywords: ["ui", "ux", "design"], file: "UI-VS-UX-image.png" }
  ];

  const match = images.find(item =>
    item.keywords.some(keyword => title.includes(keyword))
  );

  return match
    ? base + match.file
    : "https://placehold.co/600x300?text=Course+Image";
};

export default function MyEnrollments() {

  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load Student Enrollments
  useEffect(() => {

    const loadEnrollments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/courses/mine");

        const data = getEnrollmentsArray(response.data);

        setEnrollments(data);

      } catch (err) {
        console.error("Enrollment loading error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load your enrollments."
        );

      } finally {
        setLoading(false);
      }
    };

    loadEnrollments();

  }, []);

  return (
    <div className="enrollments-page">

      {/* Heading */}
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            YOUR LEARNING JOURNEY
          </p>

          <h1>My Enrollments</h1>

          <p className="muted">
            Continue learning with the courses you have joined.
          </p>
        </div>

        <div className="banner-icon">
          <GraduationCap size={45} />
        </div>
      </div>

      {/* Enrollment Count */}
      {!loading && !error && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon">
              <BookOpen />
            </span>

            <small>Total Enrolled Courses</small>

            <strong>{enrollments.length}</strong>

            <span className="muted">
              Your learning list
            </span>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="empty-state">
          Loading your enrollments...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="error">
          {error}
        </div>
      )}

      {/* Enrolled Courses */}
      {!loading && !error && (
        <div className="course-grid">

          {enrollments.length > 0 ? (

            enrollments.map((enrollment, index) => {

              const course = getCourse(enrollment);
              const courseId = getCourseId(course);

              return (
                <article
                  className="course-card"
                  key={
                    enrollment?._id ||
                    courseId ||
                    index
                  }
                >

                  {/* Course Image */}
                  <div className="course-art">

                    <img
                      src={getCourseImage(course)}
                      alt={course?.title || "Course"}
                      className="course-image"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/600x300?text=Course+Image";
                      }}
                      style={{
                        width: "100%",
                        height: "180px",
                        objectFit: "cover",
                        borderRadius: "12px"
                      }}
                    />

                  </div>

                  {/* Course Information */}
                  <div className="course-info">

                    <span className="tag">
                      {course?.level || "All Levels"}
                      {" · "}
                      {course?.duration || "Self-paced"}
                    </span>

                    <h3>
                      {course?.title || "Course Details"}
                    </h3>

                    <p>
                      {course?.description ||
                        "Continue your learning journey."}
                    </p>

                    <span className="success">
                      <CheckCircle2 size={16} />
                      Enrolled
                    </span>

                  </div>

                  {/* View Course */}
                  <div className="course-actions">

                    {courseId ? (
                      <Link
                        to={`/courses/${encodeURIComponent(String(courseId))}`}
                        className="primary-button"
                      >
                        <BookOpen size={16} />
                        View Course
                      </Link>
                    ) : (
                      <span className="muted">
                        Course details unavailable
                      </span>
                    )}

                  </div>

                </article>
              );

            })

          ) : (

            <div className="empty-state">
              <GraduationCap size={40} />

              <h3>No Enrolled Courses Yet</h3>

              <p>
                You haven't enrolled in any courses.
                Explore courses and start learning today!
              </p>

              <Link
                to="/courses"
                className="primary-button"
              >
                Explore Courses
              </Link>

            </div>

          )}

        </div>
      )}

    </div>
  );
}
