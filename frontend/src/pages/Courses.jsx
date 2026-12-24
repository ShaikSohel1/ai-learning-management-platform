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
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import Input from "../components/common/Input";
import EmptyState from "../components/common/EmptyState";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import ToastNotification from "../components/common/ToastNotification";
import { PixelWord } from "../components/common/PixelText";
import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import {
  DEMO_COURSES,
  DEMO_ENROLLMENTS,
  isDemoUser,
} from "../data/demoWorkspaceData";
import courseService from "../services/courseService";
import enrollmentService from "../services/enrollmentService";

const CATEGORY_TABS = [
  { label: "All", value: "" },
  { label: "Programming", value: "Programming" },
  { label: "Core Engineering", value: "Core Engineering" },
  { label: "Backend Development", value: "Backend Development" },
  { label: "Database", value: "Database" },
  { label: "DevOps", value: "DevOps" },
  { label: "Cloud", value: "Cloud" },
];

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
      const normalizedEnrollments = Array.isArray(enrollmentsData) ? enrollmentsData : [];
      const demo = isDemoUser(user);
      setCourses(normalizedCourses.length === 0 && demo ? DEMO_COURSES : normalizedCourses);
      setUserEnrollments(
        normalizedEnrollments.length === 0 && demo ? DEMO_ENROLLMENTS : normalizedEnrollments
      );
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

  const isEnrolled = (courseId) => userEnrollments.some((e) => e.course_id === courseId);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        kicker="Curriculum"
        title={
          <>
            Enterprise <PixelWord text="Course" accentIndices={[1]} /> Catalog
          </>
        }
        badge={<Badge variant="outline" className="tabular-nums">{courses.length} Courses</Badge>}
        subtitle="Explore curated engineering courses, interactive modules, and technical labs."
        actions={
          canManageCourses && (
            <Button icon={Plus} variant="primary" size="sm" onClick={handleOpenAddModal}>
              New Course
            </Button>
          )
        }
      />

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

      {/* Search + Category Pill Strip */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 transition-colors hover:border-hairline-hover focus-within:border-ink-tertiary sm:min-w-[220px]">
            <Search size={15} className="shrink-0 text-ink-muted" />
            <input
              type="text"
              placeholder="Search courses by title or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Filter courses"
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
          </div>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
            className="rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink transition-colors hover:border-hairline-hover focus:border-ink-tertiary focus:outline-none"
          >
            <option value="">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Course categories">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.value)}
                className={`cursor-pointer rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-transparent bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "border-transparent bg-transparent text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton height="220px" count={3} />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No Courses Found"
          description="No courses match your current search or filter criteria."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const enrolled = isEnrolled(course.id);
            const matchPercent = 90 + ((idx * 3) % 9);

            return (
              <Card key={course.id} hoverEffect className="flex flex-col justify-between">
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <Badge variant="glow" icon={Sparkles}>
                      {matchPercent}% Fit
                    </Badge>
                    <Badge variant="outline">{course.category || "General"}</Badge>
                  </div>

                  <h3 className="mb-2 text-base font-semibold tracking-tight text-ink">
                    {course.title}
                  </h3>
                  <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                    {course.description}
                  </p>

                  <div className="flex flex-wrap gap-4 border-t border-hairline pt-3 font-mono text-xs text-ink-secondary tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={12} className="text-accent" /> {course.duration || "10"}h
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BarChart size={12} className="text-accent" /> {course.difficulty || "Intermediate"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <User size={12} className="text-ink-muted" /> Track #{course.id}
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t border-hairline pt-3.5">
                  {enrolled ? (
                    <Button variant="secondary" icon={CheckCircle} disabled className="w-full">
                      Enrolled
                    </Button>
                  ) : (
                    <Button variant="primary" className="w-full" onClick={() => handleEnroll(course.id)}>
                      Enroll Now
                    </Button>
                  )}

                  {canManageCourses && (
                    <div className="mt-2 flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Edit2}
                        onClick={() => handleOpenEditModal(course)}
                        className="flex-1"
                      >
                        Edit
                      </Button>
                      {isAdmin && (
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          onClick={() => setConfirmDelete({ id: course.id, title: course.title })}
                          className="flex-1"
                        >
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

      {showModal && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm"
          onClick={() => setShowModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] rounded-2xl border border-hairline bg-surface p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 id="course-modal-title" className="text-lg font-semibold text-ink">
                {editCourse ? "Edit Course" : "Create New Course"}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowModal(false)}
                className="cursor-pointer rounded p-1 text-ink-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="flex flex-col gap-3.5">
              <Input
                id="course-title"
                label="Title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="course-desc" className="text-xs font-medium text-ink-secondary">
                  Description
                </label>
                <textarea
                  id="course-desc"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  className="w-full rounded-lg border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted hover:border-hairline-hover focus:border-ink-tertiary focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Input
                  id="course-category"
                  label="Category"
                  type="text"
                  wrapperClassName="flex-1 min-w-[140px]"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
                <Input
                  id="course-duration"
                  label="Duration (hrs)"
                  type="number"
                  min={1}
                  wrapperClassName="flex-1 min-w-[120px]"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="course-difficulty" className="text-xs font-medium text-ink-secondary">
                  Difficulty
                </label>
                <select
                  id="course-difficulty"
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  required
                  className="w-full rounded-lg border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink hover:border-hairline-hover focus:border-ink-tertiary focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="mt-2 flex justify-end gap-2.5">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  Save Course
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-course-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-2xl border border-hairline bg-surface p-6"
          >
            <h3 id="delete-course-title" className="mb-2.5 text-base font-semibold text-ink">
              Delete Course?
            </h3>
            <p className="mb-5 text-sm leading-relaxed text-ink-secondary">
              Are you sure you want to delete <strong className="text-ink">{confirmDelete.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="secondary" onClick={() => setConfirmDelete(null)}>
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
  );
}

export default Courses;
