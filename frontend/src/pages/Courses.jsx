import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Search,
  Plus,
  Edit2,
  Trash2,
  Clock,
  BarChart,
  User,
  Sparkles,
  CheckCircle,
  X,
  Filter,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import ToastNotification from "../components/common/ToastNotification";
import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import courseService from "../services/courseService";
import enrollmentService from "../services/enrollmentService";
import "../styles/courses.css";

function Courses() {
  const { user } = useAuth();
  const roleLower = user?.role?.toLowerCase() || "";
  const isAdmin = roleLower === "admin";
  const canManageCourses = roleLower === "admin" || roleLower === "instructor";

  const [courses, setCourses] = useState([]);
  const [userEnrollments, setUserEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    duration: "",
    difficulty: "Beginner",
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setShowModal(false);
        setConfirmDelete(null);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setLoadError("");
      const [coursesData, enrollmentsData] = await Promise.all([
        courseService.getCourses({ search: debouncedSearch, category, difficulty, limit: 50 }),
        enrollmentService.getMyEnrollments(),
      ]);
      const normalizedCourses = Array.isArray(coursesData)
        ? coursesData
        : coursesData?.courses || [];
      setCourses(normalizedCourses);
      setUserEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : []);
    } catch (err) {
      console.error("Error loading courses:", err);
      setLoadError(extractApiError(err, "Failed to load courses."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [debouncedSearch, category, difficulty]);

  // Handlers
  const handleOpenAddModal = () => {
    setEditCourse(null);
    setFormData({ title: "", description: "", category: "", duration: "", difficulty: "Beginner" });
    setShowModal(true);
  };

  const handleOpenEditModal = (course) => {
    setEditCourse(course);
    setFormData({
      title: course.title || "",
      description: course.description || "",
      category: course.category || "",
      duration: course.duration ?? "",
      difficulty: course.difficulty || "Beginner",
    });
    setShowModal(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        duration: Number(formData.duration) || 1,
        difficulty: formData.difficulty || "Beginner",
      };
      if (editCourse) {
        await courseService.updateCourse(editCourse.id, payload);
        setToast({ type: "success", message: `Course "${payload.title}" updated successfully.` });
      } else {
        await courseService.createCourse(payload);
        setToast({ type: "success", message: `Course "${payload.title}" created successfully.` });
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      setToast({ type: "error", message: extractApiError(err, "Failed to save course.") });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!confirmDelete) return;
    try {
      await courseService.deleteCourse(confirmDelete.id);
      setToast({ type: "success", message: `Course "${confirmDelete.title}" deleted.` });
      setConfirmDelete(null);
      loadData();
    } catch (err) {
      setToast({ type: "error", message: extractApiError(err, "Failed to delete course.") });
      setConfirmDelete(null);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await enrollmentService.enrollInCourse(courseId);
      setToast({ type: "success", message: "Enrolled successfully! Check My Learning to track progress." });
      loadData();
    } catch (err) {
      setToast({ type: "error", message: extractApiError(err, "Could not complete enrollment.") });
    }
  };

  const isEnrolled = (courseId) => {
    return userEnrollments.some((e) => e.course_id === courseId);
  };

  return (
    <AppLayout>
      <div className="courses-container">
        {/* Header Bar */}
        <div className="courses-header-bar">
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>📚 Enterprise Course Catalog</h1>
            <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
              Explore AI-curated learning paths, interactive modules, and technical labs.
            </p>
          </div>

          {canManageCourses && (
            <Button icon={Plus} variant="glow" onClick={handleOpenAddModal}>
              Create New Course
            </Button>
          )}
        </div>

        <ToastNotification
          message={toast?.message}
          type={toast?.type}
          onClose={() => setToast(null)}
        />

        {loadError && (
          <ToastNotification
            message={loadError}
            type="error"
            onClose={() => setLoadError("")}
          />
        )}

        {/* Filter Toolbar */}
        <Card style={{ marginBottom: "24px" }}>
          <div className="courses-filter-bar">
            <div className="filter-input-box">
              <Search size={17} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Filter courses by title or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Programming">Programming</option>
              <option value="Database">Database</option>
              <option value="DevOps">DevOps</option>
              <option value="Cloud">Cloud</option>
            </select>

            <select className="filter-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </Card>

        {/* Course Cards Grid */}
        {loading ? (
          <LoadingSkeleton height="220px" count={3} />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No Courses Found"
            description="No courses match your current search or filter criteria."
          />
        ) : (
          <div className="courses-grid">
            {courses.map((course, idx) => {
              const enrolled = isEnrolled(course.id);
              const matchPercent = 90 + ((idx * 3) % 9);

              return (
                <Card key={course.id} hoverEffect style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    {/* Course Banner Header */}
                    <div className="course-card-banner">
                      <Badge variant="glow" icon={Sparkles}>
                        {matchPercent}% AI Match
                      </Badge>
                      <Badge variant="primary">{course.category || "General"}</Badge>
                    </div>

                    <h3 className="course-card-title">{course.title}</h3>
                    <p className="course-card-desc">{course.description}</p>

                    <div className="course-card-meta">
                      <span>
                        <Clock size={14} color="var(--color-primary)" /> {course.duration || "10"} hrs
                      </span>
                      <span>
                        <BarChart size={14} color="var(--color-primary)" /> {course.difficulty || "Intermediate"}
                      </span>
                      <span>
                        <User size={14} color="var(--color-primary)" /> Senior Architect
                      </span>
                    </div>
                  </div>

                  <div className="course-card-actions">
                    {enrolled ? (
                      <Button variant="secondary" icon={CheckCircle} disabled style={{ width: "100%" }}>
                        Enrolled
                      </Button>
                    ) : (
                      <Button variant="glow" style={{ width: "100%" }} onClick={() => handleEnroll(course.id)}>
                        Enroll Now
                      </Button>
                    )}

                    {canManageCourses && (
                      <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                        <Button variant="outline" size="sm" icon={Edit2} onClick={() => handleOpenEditModal(course)} style={{ flex: 1 }}>
                          Edit
                        </Button>
                        {isAdmin && (
                          <Button variant="danger" size="sm" icon={Trash2} onClick={() => setConfirmDelete({ id: course.id, title: course.title })} style={{ flex: 1 }}>
                            Delete
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Modal: Create / Edit Course */}
        {showModal && (
          <div className="modal-backdrop" onClick={() => setShowModal(false)}>
            <div
              className="modal-content"
              role="dialog"
              aria-modal="true"
              aria-labelledby="course-modal-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 id="course-modal-title" style={{ fontSize: "1.2rem", fontWeight: 800 }}>
                  {editCourse ? "Edit Course" : "Create New Course"}
                </h3>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setShowModal(false)}
                  style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveCourse}>
                <div style={{ marginBottom: "14px" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Description</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: "flex", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: "140px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Category</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: "120px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Duration (hrs)</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "18px" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Difficulty</label>
                  <select
                    className="form-control"
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    required
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="glow" loading={saving}>Save Course</Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Confirm Delete Modal */}
        {confirmDelete && (
          <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
            <div
              className="modal-content"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-course-title"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: "420px" }}
            >
              <h3 id="delete-course-title" style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: "10px" }}>
                Delete Course?
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", marginBottom: "20px", lineHeight: 1.5 }}>
                Are you sure you want to delete <strong>{confirmDelete.title}</strong>? This action cannot be undone.
              </p>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <Button type="button" variant="outline" onClick={() => setConfirmDelete(null)}>
                  Cancel
                </Button>
                <Button type="button" variant="danger" onClick={handleDeleteCourse}>
                  Delete Course
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Courses;