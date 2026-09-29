package com.sohel.ailms.controller;

import com.sohel.ailms.dto.course.CourseCreateRequest;
import com.sohel.ailms.dto.course.CourseResponse;
import com.sohel.ailms.dto.course.CourseUpdateRequest;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/courses", "/api/courses"})
@Tag(name = "Courses", description = "Course curriculum catalog, creation, update, and search endpoints")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @PostMapping("")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN') or hasRole('INSTRUCTOR')")
    @Operation(summary = "Add a new course (Instructor/Admin only)")
    public CourseResponse addCourse(
            @Valid @RequestBody CourseCreateRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return courseService.createCourse(request, userDetails != null ? userDetails.getId() : null);
    }

    @GetMapping("")
    @Operation(summary = "Retrieve filtered and paginated course catalog")
    public List<CourseResponse> readCourses(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "difficulty", required = false) String difficulty,
            @RequestParam(value = "sort", defaultValue = "id") String sort,
            @RequestParam(value = "page", defaultValue = "1") int page,
            @RequestParam(value = "limit", defaultValue = "10") int limit
    ) {
        return courseService.getAllCourses(search, category, difficulty, sort, page, limit);
    }

    @GetMapping("/{course_id}")
    @Operation(summary = "Get single course details by ID")
    public CourseResponse readCourse(@PathVariable("course_id") Integer courseId) {
        return courseService.getCourseById(courseId);
    }

    @PutMapping("/{course_id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('INSTRUCTOR')")
    @Operation(summary = "Update an existing course")
    public CourseResponse editCourse(
            @PathVariable("course_id") Integer courseId,
            @Valid @RequestBody CourseUpdateRequest request
    ) {
        return courseService.updateCourse(courseId, request);
    }

    @DeleteMapping("/{course_id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete course by ID (Admin only)")
    public Map<String, String> removeCourse(@PathVariable("course_id") Integer courseId) {
        courseService.deleteCourse(courseId);
        return Map.of("message", "Course deleted successfully");
    }
}
