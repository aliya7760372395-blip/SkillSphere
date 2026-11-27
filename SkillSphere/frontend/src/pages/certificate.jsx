
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./Certificate.css";

export default function Certificate() {

  const { id } = useParams();

  // Get logged-in student details
  const { user } = useAuth();

  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // Fetch Certificate Details
  useEffect(() => {

    let active = true;

    const fetchCertificate = async () => {

      try {

        setLoading(true);
        setError("");
        setEnrollment(null);

        const response = await api.get("/enrollments/my");

        console.log(
          "Enrollment API Response:",
          response.data
        );

        const data = response.data;

        const enrollments = Array.isArray(data)
          ? data
          : data.enrollments ||
            data.courses ||
            data.results ||
            data.items ||
            [];

        // Find enrolled course
        const found = enrollments.find((item) => {

          const courseId =
            item.course?._id ||
            item.courseId?._id ||
            item.courseId ||
            item.course;

          return String(courseId) === String(id);

        });

        if (!found) {

          throw new Error(
            "Course enrollment not found. Please enroll in this course."
          );

        }

        // Check course progress
        const progress = Number(
          found.progress ??
          found.completionPercentage ??
          0
        );

        const completedMaterials =
          found.completedMaterials || [];

        const videoCompleted =
          completedMaterials.includes("video");

        const pdfCompleted =
          completedMaterials.includes("pdf");

        if (
          progress < 100 ||
          !videoCompleted ||
          !pdfCompleted ||
          !found.certificateId
        ) {

          throw new Error(
            "Complete the learning video and PDF to unlock your certificate. Current progress: " +
            progress + "%"
          );

        }

        if (active) {

          setEnrollment(found);

        }

      } catch (err) {

        console.error("Certificate Error:", err);

        if (active) {

          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load certificate."
          );

        }

      } finally {

        if (active) {

          setLoading(false);

        }

      }

    };

    if (id) {

      fetchCertificate();

    } else {

      setError("Course ID is missing.");
      setLoading(false);

    }

    return () => {

      active = false;

    };

  }, [id]);

  // Download Certificate PDF
  const downloadPDF = async () => {

    try {

      setDownloading(true);

      const response = await api.get(
        `/enrollments/${id}/certificate`,
        {
          responseType: "blob"
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: "application/pdf"
        }
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download =
        "SkillSphere-Certificate.pdf";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {

        window.URL.revokeObjectURL(url);

      }, 1000);

    } catch (err) {

      console.error("PDF Download Error:", err);

      alert(
        "Unable to download certificate. Please try again."
      );

    } finally {

      setDownloading(false);

    }

  };

  // Loading Screen
  if (loading) {

    return (

      <div className="certificate-message">

        <h2>Loading Certificate...</h2>

        <p>
          Please wait while we verify your course completion.
        </p>

      </div>

    );

  }

  // Error Screen
  if (error) {

    return (

      <div className="certificate-message">

        <h2>Certificate Unavailable</h2>

        <p>{error}</p>

        <Link to="/courses">

          ← Back to Courses

        </Link>

      </div>

    );

  }

  if (!enrollment) {

    return null;

  }

  // Get actual logged-in student name
  const studentName =
    user?.name ||
    user?.fullName ||
    enrollment.student?.name ||
    enrollment.student?.fullName ||
    enrollment.studentName ||
    "Student";

  // Get course name
  const courseName =
    enrollment.course?.title ||
    enrollment.course?.name ||
    enrollment.courseName ||
    "Course";

  // Get actual completion date
  const completionDate = enrollment.completedAt
    ? new Date(
        enrollment.completedAt
      ).toLocaleDateString("en-IN")
    : "Not available";

  return (

    <div className="certificate-page">

      {/* Certificate Toolbar */}

      <div className="certificate-toolbar">

        <Link
          to="/courses"
          className="certificate-back"
        >

          ← Back to Courses

        </Link>

        <button
          onClick={downloadPDF}
          disabled={downloading}
        >

          {downloading
            ? "Downloading..."
            : "⬇ Download Certificate PDF"}

        </button>

      </div>

      {/* Certificate Preview */}

      <div className="certificate-preview">

        <div className="certificate-inner">

          {/* Brand Name */}

          <h1 className="certificate-brand">

            SkillSphere

          </h1>

          <p className="certificate-tagline">

            LEARN. GROW. ACHIEVE.

          </p>

          <div className="certificate-line"></div>

          {/* Certificate Title */}

          <h2>CERTIFICATE</h2>

          <h3>OF COMPLETION</h3>

          <p className="certificate-intro">

            This certificate is proudly presented to

          </p>

          {/* Student Name */}

          <h1 className="student-name">

            {studentName}

          </h1>

          <div className="name-underline"></div>

          <p className="certificate-description">

            For successfully completing the course

          </p>

          {/* Course Name */}

          <h2 className="course-name">

            {courseName}

          </h2>

          <p className="certificate-congratulations">

            Congratulations on your achievement!

          </p>

          {/* Certificate Footer */}

          <div className="certificate-footer">

            {/* Completion Date */}

            <div>

              <p>Completion Date</p>

              <strong>{completionDate}</strong>

            </div>

            {/* Verified Seal */}

            <div className="certificate-seal">

              <span>★</span>

              <strong>VERIFIED</strong>

              <small>COMPLETION</small>

            </div>

            {/* Authorized Signature */}

            <div className="certificate-signature">

              <p>SkillSphere</p>

              <div></div>

              <strong>Authorized Platform</strong>

            </div>

          </div>

          {/* Certificate ID */}

          <p className="certificate-id">

            Certificate ID: {enrollment.certificateId}

          </p>

        </div>

      </div>

    </div>

  );

}
