
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  Download,
  GraduationCap
} from "lucide-react";

import api from "../services/api";
import "./Certificates.css";

// Get enrollments from different response formats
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

// Get course details
const getCourse = (item) => {
  return item?.course || item?.courseId || {};
};

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        setError("");

        // SAME API as MyEnrollments.jsx
        const response = await api.get("/courses/mine");

        console.log("Certificate Enrollment Data:", response.data);

        const enrollments = getEnrollmentsArray(response.data);

        console.log("All Enrollments:", enrollments);

        // Find completed courses
        const completedCourses = enrollments.filter((item) => {
          const progress = Number(
            item.progress ??
            item.completionPercentage ??
            item.courseProgress ??
            0
          );

          console.log(
            "Course:",
            getCourse(item)?.title,
            "Progress:",
            progress
          );

          return progress >= 100;
        });

        setCertificates(completedCourses);

      } catch (err) {
        console.error("Certificate Error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load certificates."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  if (loading) {
    return <div className="certificates-loading">
      Loading your certificates...
    </div>;
  }

  if (error) {
    return <div className="certificates-error">
      <h2>Unable to Load Certificates</h2>
      <p>{error}</p>
    </div>;
  }

  return (
    <div className="certificates-page">

      <div className="certificates-header">
        <div>
          <h1>My Certificates</h1>
          <p>
            Your learning achievements and course completion certificates.
          </p>
        </div>

        <div className="certificates-icon">
          <GraduationCap size={40} />
        </div>
      </div>

      <div className="certificates-summary">
        <div className="summary-icon">
          <Award size={30} />
        </div>

        <div>
          <h2>{certificates.length}</h2>
          <p>Certificates Earned</p>
        </div>
      </div>

      {certificates.length === 0 ? (

        <div className="certificates-empty">
          <Award size={65} />

          <h2>No Certificates Yet</h2>

          <p>
            Complete your enrolled courses to earn certificates.
            Your achievements will appear here.
          </p>

          <Link
            to="/courses"
            className="explore-courses-btn"
          >
            <BookOpen size={18} />
            Explore Courses
          </Link>
        </div>

      ) : (

        <div className="certificates-grid">

          {certificates.map((item, index) => {

            const course = getCourse(item);

            const courseId =
              typeof course === "object"
                ? course?._id || course?.id
                : course;

            const courseName =
              (typeof course === "object" &&
                (course?.title || course?.name)) ||
              item.courseName ||
              "Completed Course";

            const completionDate = item.completedAt
              ? new Date(item.completedAt).toLocaleDateString("en-IN")
              : "Completed";

            return (
              <div
                className="certificate-card"
                key={item._id || courseId || index}
              >

                <div className="certificate-card-icon">
                  <Award size={42} />
                </div>

                <span className="certificate-status">
                  ✓ Completed
                </span>

                <h3>{courseName}</h3>

                <p>
                  Congratulations! You have successfully
                  completed this course.
                </p>

                <div className="certificate-date">
                  <strong>Completion Date:</strong>
                  <span>{completionDate}</span>
                </div>

                {courseId && (
                  <Link
                    to={`/certificates/${courseId}`}
                    className="view-certificate-btn"
                  >
                    <Download size={18} />
                    View Certificate
                  </Link>
                )}

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}
