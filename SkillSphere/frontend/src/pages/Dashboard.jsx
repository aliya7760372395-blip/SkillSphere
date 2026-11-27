
import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  ArrowUpRight,
  Sparkles
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// Generate course image URL
const getCourseImage = (course) => {
  if (!course.image) {
    return "/default-course.png";
  }

  if (/^https?:\/\//i.test(course.image)) {
    return course.image;
  }

  const baseURL =
    api.defaults.baseURL || "http://localhost:5000";

  const serverURL = baseURL
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");

  const imagePath = course.image.replace(/^\/+/, "");

  return `${serverURL}/${imagePath}`;
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [coursesResponse, mineResponse] =
          await Promise.all([
            api.get("/courses"),
            api.get("/courses/mine")
          ]);

        const coursesData = coursesResponse.data;
        const mineData = mineResponse.data;

        setCourses(
          Array.isArray(coursesData)
            ? coursesData
            : coursesData.courses || []
        );

        setMine(
          Array.isArray(mineData)
            ? mineData
            : mineData.enrollments || []
        );
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div>
      {/* WELCOME BANNER */}
      <div className="welcome-banner">
        <div>
          <p className="eyebrow">YOUR LEARNING SPACE</p>

          <h1>
            Welcome back, {user?.name?.split(" ")[0] || "Student"} 👋
          </h1>

          <p className="banner-sub">
            Every new skill takes you one step closer to your goals.
          </p>
        </div>

        <div className="banner-icon">
          <GraduationCap size={58} />
        </div>
      </div>

      {/* DASHBOARD OVERVIEW */}
      <div className="section-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2>Your dashboard</h2>
        </div>

        <Link className="text-link" to="/courses">
          Explore courses
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* STATISTICS */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">
            <BookOpen />
          </span>

          <small>Available courses</small>
          <strong>{courses.length}</strong>
          <span className="muted">Ready to explore</span>
        </div>

        <div
          className="stat-card"
          onClick={() => navigate("/enrollments")}
          style={{ cursor: "pointer" }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter") navigate("/enrollments");
          }}
        >
          <span className="stat-icon">
            <GraduationCap />
          </span>

          <small>My enrollments</small>
          <strong>{mine.length}</strong>
          <span className="muted">Your learning list</span>
        </div>

        <div className="stat-card">
          <span className="stat-icon">
            <Sparkles />
          </span>

          <small>Learning status</small>
          <strong>Active</strong>
          <span className="muted">Keep up the momentum</span>
        </div>
      </div>

      {/* CONTINUE EXPLORING */}
      <div className="section-heading">
        <div>
          <p className="eyebrow">KEEP GROWING</p>
          <h2>Continue exploring</h2>
        </div>
      </div>

      {/* COURSE GRID */}
      {loading ? (
        <div className="empty-state">Loading courses...</div>
      ) : (
        <div className="course-grid">
          {courses.length > 0 ? (
            courses.slice(0, 3).map((course, i) => (
              <article className="course-card" key={course._id}>
                <div className={`course-art art-${i % 3}`}>
                  <img
                    src={getCourseImage(course)}
                    alt={course.title}
                    className="course-image"
                    onError={(e) => {
                      e.currentTarget.src = "/default-course.png";
                    }}
                  />
                </div>

                <div className="course-info">
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                </div>

                <div className="course-actions">
                  <Link
                    to={`/courses/${course._id}`}
                    className="primary-button"
                  >
                    <BookOpen size={16} />
                    View Course
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              No courses have been added yet. Check back soon.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
