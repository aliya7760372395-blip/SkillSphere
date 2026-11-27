import api from "./api";

// Enroll in a course
export const enrollCourse = async (courseId) => {
  const response = await api.post("/enrollments", {
  courseId,
});
  return response.data;
};

// Get my enrollments
export const getMyEnrollments = async () => {
  const response = await api.get("/api/enrollments/my");
  return response.data;
};

// Update course progress
export const updateProgress = async (enrollmentId, progress) => {
  const response = await api.put(
    `/api/enrollments/${enrollmentId}/progress`,
    { progress }
  );
  return response.data;
};