
import { useEffect, useState } from "react";
import {
  Search,
  CheckCircle2,
  BookOpen
} from "lucide-react";

import api from "../services/api";
import { Link } from "react-router-dom";

// Course Images
const getCourseImage = (course) => {
  const title = (
    (course.title || "") + " " +
    (course.category || "")
  ).toLowerCase();

  const base =
    "http://localhost:5000/uploads/img%20for%20courses/";

  const images = [
    { keywords: ["artificial intelligence"], file: "AI%20image.png" },
    { keywords: ["android"], file: "android-app-development.png" },
    { keywords: ["blockchain"], file: "blockchain-development.png" },
    { keywords: ["cloud computing", "cloud"], file: "cloud-computing.png" },
    { keywords: ["cyber security", "cybersecurity"], file: "cyber-security.png" },
    { keywords: ["data analytics", "data analysis"], file: "data-analytics.png" },
    { keywords: ["devops", "docker"], file: "devops-with-docker.png" },
    { keywords: ["digital marketing"], file: "digital-marketing.png" },
    { keywords: ["game development", "unity"], file: "game-development-unity.png" },
    { keywords: ["ios"], file: "iOS-app-development.png" },
    { keywords: ["java"], file: "java-programming.png" },
    { keywords: ["mern full stack development"], file: "MERN-full-stack-development.png" },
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

// Get courses from API response
const getCoursesArray = (data) => {
  if (Array.isArray(data)) return data;

  return (
    data?.courses ||
    data?.results ||
    data?.items ||
    data?.data?.courses ||
    []
  );
};

// Get course ID
const getCourseId = (course) =>
  course?._id || course?.id || course?.courseId;

export default function Courses() {

  const [courses, setCourses] = useState([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Store enrolled course IDs
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [enrollingId, setEnrollingId] = useState(null);

  // Load Courses and Enrollments
  const load = async () => {
    try {
      setLoading(true);
      setError("");

      const [coursesResponse, mineResponse] =
        await Promise.all([
          api.get("/courses"),
          api.get("/courses/mine").catch(() => null)
        ]);

      setCourses(getCoursesArray(coursesResponse.data));

      if (mineResponse) {
        const enrollments = getCoursesArray(mineResponse.data);

        const ids = enrollments.map(item =>
          typeof item === "string"
            ? item
            : getCourseId(item.course || item)
        ).filter(Boolean).map(String);

        setEnrolledCourses(ids);
      }

    } catch (err) {
      console.error("Course loading error:", err);
      setError("Could not load courses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Enroll Course
  const enroll = async (id) => {

    if (!id) {
      setError("Course ID is missing.");
      return;
    }

    if (enrolledCourses.includes(String(id))) {
      return;
    }

    setMessage("");
    setError("");
    setEnrollingId(String(id));

    try {
      const { data } = await api.post(
        `/courses/${id}/enroll`
      );

      // Change button only after successful API response
      setEnrolledCourses(prev => [
        ...new Set([...prev, String(id)])
      ]);

      setMessage(data.message || "Successfully enrolled!");

    } catch (err) {
      console.error("Enrollment error:", err);

      setError(
        err.response?.data?.message ||
        "Enrollment failed. Please try again."
      );

    } finally {
      setEnrollingId(null);
    }
  };

  // Search Courses
  const filtered = courses.filter(course =>
    `${course.title || ""} ${course.category || ""}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <div>

      {/* Heading */}
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            LEARN SOMETHING NEW
          </p>

          <h1>Explore courses</h1>

          <p className="muted">
            Find a course that moves you forward.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="search-box">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search courses or categories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Messages */}
      {message && (
        <div className="success">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="empty-state">
          Loading courses...
        </div>
      )}

      {/* Course Grid */}
      {!loading && !error && (
        <div className="course-grid">

          {filtered.length > 0 ? (

            filtered.map((course, index) => {

              const courseId = getCourseId(course);
              const isEnrolled =
                enrolledCourses.includes(String(courseId));

              const isEnrolling =
                enrollingId === String(courseId);

              return (

                <article
                  className="course-card"
                  key={courseId || index}
                >

                  {/* Course Image */}
                  <div className="course-art">

                    <img
                      src={getCourseImage(course)}
                      alt={course.title}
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

                    <span>
                      {course.category}
                    </span>

                  </div>

                  {/* Course Information */}
                  <div className="course-info">

                    <span className="tag">
                      {course.level} · {course.duration}
                    </span>

                    <h3>{course.title}</h3>

                    <p>{course.description}</p>

                  </div>

                  {/* Course Actions */}
                  <div className="course-actions">

                    <Link
                      className="primary-button"
                      to={
                        courseId
                          ? `/courses/${encodeURIComponent(String(courseId))}`
                          : "/courses"
                      }
                    >
                      <BookOpen size={16} />
                      View Course
                    </Link>

                    <button
                      type="button"
                      className="primary-button"
                      disabled={
                        !courseId ||
                        isEnrolled ||
                        isEnrolling
                      }
                      onClick={() => enroll(courseId)}
                      style={
                        isEnrolled
                          ? {
                              backgroundColor: "#16834a",
                              color: "#ffffff",
                              cursor: "default"
                            }
                          : {}
                      }
                    >
                      {isEnrolling ? (
                        "Enrolling..."
                      ) : isEnrolled ? (
                        <>
                          <CheckCircle2 size={17} />
                          Enrolled ✓
                        </>
                      ) : (
                        "Enroll now"
                      )}
                    </button>

                  </div>

                </article>
              );
            })

          ) : (

            <div className="empty-state">
              No matching courses found.
            </div>

          )}

        </div>
      )}

    </div>
  );
}
