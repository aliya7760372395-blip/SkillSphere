
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import "./CourseVideo.css";

export default function CourseVideo() {

  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState("");
  const [downloading, setDownloading] = useState(false);

  const progress = enrollment?.progress || 0;

  const completedMaterials =
    enrollment?.completedMaterials || [];

  const videoCompleted =
    completedMaterials.includes("video");

  const pdfCompleted =
    completedMaterials.includes("pdf");

  const certificateAvailable =
    progress === 100 &&
    videoCompleted &&
    pdfCompleted &&
    !!enrollment?.certificateId;

  // Fetch course and enrollment details
  useEffect(() => {

    let active = true;

    const fetchCourse = async () => {

      try {

        setLoading(true);
        setError("");
        setMessage("");
        setEnrollment(null);

        const [courseResponse, enrollmentResponse] =
          await Promise.all([
            api.get(`/courses/${id}`),
            api.get("/enrollments/my")
          ]);

        if (!active) return;

        const courseData =
          courseResponse.data.course ||
          courseResponse.data;

        setCourse(courseData);

        const enrollments =
          enrollmentResponse.data.enrollments ||
          enrollmentResponse.data;

        const currentEnrollment =
          Array.isArray(enrollments)
            ? enrollments.find((item) => {

                const courseId =
                  item.course?._id ||
                  item.course;

                return String(courseId) === String(id);

              })
            : null;

        setEnrollment(currentEnrollment || null);

      } catch (err) {

        if (!active) return;

        console.error("Course loading error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load course materials."
        );

      } finally {

        if (active) setLoading(false);

      }
    };

    if (id) {
      fetchCourse();
    } else {
      setError("Course ID is missing.");
      setLoading(false);
    }

    return () => {
      active = false;
    };

  }, [id]);

  // Mark video or PDF as completed
  const completeMaterial = async (materialType) => {

    if (!enrollment) {

      setMessage("Please enroll in this course first.");
      return;

    }

    if (updating) return;

    try {

      setUpdating(materialType);
      setMessage("");

      const response = await api.post(
        `/enrollments/${id}/materials/${materialType}/complete`
      );

      const updatedEnrollment =
        response.data.enrollment;

      setEnrollment(updatedEnrollment);

      if (updatedEnrollment.progress === 100) {

        setMessage(
          "Congratulations! You have completed the course. Your certificate is available."
        );

      } else {

        setMessage(
          materialType === "video"
            ? "Video completed successfully!"
            : "PDF completed successfully!"
        );

      }

    } catch (err) {

      console.error("Completion error:", err);

      setMessage(
        err.response?.data?.message ||
        "Unable to update course progress."
      );

    } finally {

      setUpdating("");

    }
  };

  // Download certificate
  const downloadCertificate = async () => {

    try {

      setDownloading(true);
      setMessage("");

      const response = await api.get(
        `/enrollments/${id}/certificate`,
        {
          responseType: "blob"
        }
      );

      const blob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = "SkillSphere-Certificate.pdf";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setMessage("Certificate downloaded successfully!");

    } catch (err) {

      console.error("Certificate error:", err);

      setMessage(
        "Unable to download certificate. Please complete both course materials."
      );

    } finally {

      setDownloading(false);

    }
  };

  // Backend server URL
  const getServerUrl = () => {

    const baseURL =
      api.defaults.baseURL ||
      "http://localhost:5000";

    return baseURL
      .replace(/\/api\/?$/, "")
      .replace(/\/+$/, "");

  };

  // Convert YouTube URL
  const getVideoUrl = (url) => {

    if (!url) return "";

    try {

      const video = new URL(url);

      let videoId = "";

      if (video.hostname.includes("youtu.be")) {

        videoId = video.pathname
          .substring(1)
          .split("/")[0];

      } else if (
        video.hostname.includes("youtube.com") ||
        video.hostname.includes("youtube-nocookie.com")
      ) {

        videoId =
          video.searchParams.get("v") ||
          video.pathname.split("/embed/")[1]?.split("/")[0] ||
          video.pathname.split("/shorts/")[1]?.split("/")[0] ||
          "";

      }

      if (videoId) {

        return `https://www.youtube.com/embed/${videoId}`;

      }

      return url;

    } catch {

      return url;

    }
  };

  // Generate PDF URL
  const getPdfUrl = (url) => {

    if (!url) return "";

    if (/^https?:\/\//i.test(url)) {

      return url;

    }

    const cleanPath = url.replace(/^\/+/, "");

    const path = cleanPath.startsWith("uploads/")
      ? cleanPath
      : `uploads/pdfs/${cleanPath}`;

    return `${getServerUrl()}/${path}`;

  };

  // Loading
  if (loading) {

    return (

      <div className="course-video-page">

        <div className="loading-box">

          <div className="loader"></div>

          <h2>Loading course materials...</h2>

        </div>

      </div>

    );
  }

  // Error
  if (error || !course) {

    return (

      <div className="course-video-page">

        <div className="error-box">

          <h2>
            {error || "Course not found"}
          </h2>

          <Link to="/courses" className="back-btn">

            Back to Courses

          </Link>

        </div>

      </div>

    );
  }

  return (

    <div className="course-video-page">

      {/* COURSE DETAILS */}

      <div className="course-header">

        <span className="course-tag">

          SKILLSPHERE LEARNING

        </span>

        <h1>{course.title}</h1>

        <p>{course.description}</p>

      </div>

      {/* COURSE PROGRESS */}

      <div className="course-progress-card">

        <h2>📊 Your Course Progress</h2>

        <div className="progress-info">

          <span>Course Completion</span>

          <strong>{progress}%</strong>

        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Course progress"
        >

          <div
            className="progress-fill"
            style={{
              width: `${progress}%`
            }}
          />

        </div>

        <div className="completion-status">

          <p>
            {videoCompleted ? "✅" : "⏳"}
            {" "}Learning Video
          </p>

          <p>
            {pdfCompleted ? "✅" : "⏳"}
            {" "}Study Materials
          </p>

        </div>

        {!enrollment && (

          <p className="course-message">

            Please enroll in this course to track your
            progress and earn a certificate.

          </p>

        )}

        {message && (

          <div className="course-message" role="status">

            {message}

          </div>

        )}

      </div>

      {/* COURSE MATERIALS */}

      <h2 className="section-title">

        Course Learning Materials

      </h2>

      {/* MAIN COURSE VIDEO */}

      {course.videoUrl && (

        <div className="lesson-card">

          <h3>🎬 Learning Video</h3>

          <div className="video-container">

            <iframe
              src={getVideoUrl(course.videoUrl)}
              title={`${course.title} Learning Video`}
              width="100%"
              height="450"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />

          </div>

          <button
            type="button"
            className={
              videoCompleted
                ? "complete-btn completed-btn"
                : "complete-btn"
            }
            disabled={
              !enrollment ||
              videoCompleted ||
              !!updating
            }
            onClick={() => completeMaterial("video")}
          >

            {videoCompleted
              ? "✓ Video Completed"
              : updating === "video"
              ? "Updating..."
              : "Mark Video as Completed"}

          </button>

        </div>

      )}

      {/* MAIN COURSE PDF */}

      {course.pdfUrl && (

        <div className="lesson-card">

          <h3>📚 Course Study Materials</h3>

          <iframe
            src={getPdfUrl(course.pdfUrl)}
            title="Course PDF Notes"
            width="100%"
            height="600"
          />

          <div className="pdf-buttons">

            <a
              href={getPdfUrl(course.pdfUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="pdf-view-btn"
            >

              View PDF

            </a>

            <a
              href={getPdfUrl(course.pdfUrl)}
              download
              className="pdf-download-btn"
            >

              Download PDF

            </a>

          </div>

          <button
            type="button"
            className={
              pdfCompleted
                ? "complete-btn completed-btn"
                : "complete-btn"
            }
            disabled={
              !enrollment ||
              pdfCompleted ||
              !!updating
            }
            onClick={() => completeMaterial("pdf")}
          >

            {pdfCompleted
              ? "✓ PDF Completed"
              : updating === "pdf"
              ? "Updating..."
              : "Mark PDF as Completed"}

          </button>

        </div>

      )}

      {/* ADDITIONAL LESSONS */}

      {Array.isArray(course.lessons) &&
        course.lessons.length > 0 && (

          <>

            <h2 className="section-title">

              Additional Course Lessons

            </h2>

            {course.lessons.map((lesson, index) => (

              <div
                className="lesson-card"
                key={lesson._id || index}
              >

                <h3>

                  Lesson {index + 1}: {lesson.title}

                </h3>

                {/* VIDEO LESSON */}

                {lesson.type === "video" &&
                  lesson.videoUrl && (

                    <div className="video-container">

                      <iframe
                        src={getVideoUrl(lesson.videoUrl)}
                        title={lesson.title}
                        width="100%"
                        height="400"
                        allowFullScreen
                      />

                    </div>

                  )}

                {/* PDF LESSON */}

                {lesson.type === "pdf" &&
                  lesson.pdfUrl && (

                    <>

                      <iframe
                        src={getPdfUrl(lesson.pdfUrl)}
                        title={lesson.title}
                        width="100%"
                        height="500"
                      />

                      <a
                        href={getPdfUrl(lesson.pdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pdf-download-btn"
                      >

                        View / Download PDF

                      </a>

                    </>

                  )}

                {/* TEXT LESSON */}

                {lesson.type === "text" && (

                  <p className="lesson-content">

                    {lesson.content}

                  </p>

                )}

              </div>

            ))}

          </>

        )}

      {/* NO MATERIALS */}

      {!course.videoUrl &&
        !course.pdfUrl &&
        (!course.lessons ||
          course.lessons.length === 0) && (

          <div className="empty-materials">

            <h3>No Learning Materials Available Yet</h3>

            <p>

              Course materials will be added soon.

            </p>

          </div>

        )}

      {/* CERTIFICATE SECTION */}

      <div className="certificate-section">

        <h2>🏆 Course Completion Certificate</h2>

        {certificateAvailable ? (

          <>

            <h3>Congratulations!</h3>

            <p>

              You have successfully completed this course.

              Your SkillSphere certificate is ready.

            </p>

            <button
              type="button"
              className="certificate-btn"
              onClick={downloadCertificate}
              disabled={downloading}
            >

              {downloading
                ? "Downloading..."
                : "Download Certificate"}

            </button>

          </>

        ) : (

          <>

            <h3>🔒 Certificate Locked</h3>

            <p>

              Complete the learning video and PDF study
              materials to unlock your certificate.

            </p>

            <button
              type="button"
              className="certificate-btn locked-btn"
              disabled
            >

              Certificate Locked

            </button>

          </>

        )}

      </div>

      {/* BACK BUTTON */}

      <Link to="/courses" className="back-btn">

        ← Back to Courses

      </Link>

    </div>

  );
}
