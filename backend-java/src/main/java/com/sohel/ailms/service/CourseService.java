package com.sohel.ailms.service;

import com.sohel.ailms.dto.course.CourseCreateRequest;
import com.sohel.ailms.dto.course.CourseResponse;
import com.sohel.ailms.dto.course.CourseUpdateRequest;
import com.sohel.ailms.entity.Course;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.BadRequestException;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.repository.CourseRepository;
import com.sohel.ailms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    @Transactional
    public CourseResponse createCourse(CourseCreateRequest request, Integer userId) {
        if (courseRepository.existsByTitle(request.getTitle().trim())) {
            throw new BadRequestException("Course with this title already exists");
        }

        User creator = null;
        if (userId != null) {
            creator = userRepository.findById(userId).orElse(null);
        }

        Course course = Course.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .category(request.getCategory().trim())
                .duration(request.getDuration())
                .difficulty(request.getDifficulty().trim())
                .creator(creator)
                .build();

        Course saved = courseRepository.save(course);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getAllCourses(
            String search,
            String category,
            String difficulty,
            String sort,
            int page,
            int limit
    ) {
        int safePage = Math.max(page - 1, 0); // 0-indexed for Spring Data
        int safeLimit = Math.min(Math.max(limit, 1), 100);

        Sort sorting = switch (sort != null ? sort.toLowerCase() : "id") {
            case "title" -> Sort.by("title").ascending();
            case "duration" -> Sort.by("duration").ascending();
            case "difficulty" -> Sort.by("difficulty").ascending();
            default -> Sort.by("id").ascending();
        };

        Pageable pageable = PageRequest.of(safePage, safeLimit, sorting);

        String safeSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        String safeCategory = (category != null && !category.isBlank()) ? category.trim() : null;
        String safeDifficulty = (difficulty != null && !difficulty.isBlank()) ? difficulty.trim() : null;

        Page<Course> coursePage = courseRepository.findCoursesFiltered(safeSearch, safeCategory, safeDifficulty, pageable);
        return coursePage.getContent().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Integer courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + courseId));
        return toResponse(course);
    }

    @Transactional
    public CourseResponse updateCourse(Integer courseId, CourseUpdateRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + courseId));

        var duplicate = courseRepository.findByTitle(request.getTitle().trim());
        if (duplicate.isPresent() && !duplicate.get().getId().equals(courseId)) {
            throw new BadRequestException("Course title already exists");
        }

        course.setTitle(request.getTitle().trim());
        course.setDescription(request.getDescription().trim());
        course.setCategory(request.getCategory().trim());
        course.setDuration(request.getDuration());
        course.setDifficulty(request.getDifficulty().trim());

        Course saved = courseRepository.save(course);
        return toResponse(saved);
    }

    @Transactional
    public void deleteCourse(Integer courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + courseId));
        courseRepository.delete(course);
    }

    public CourseResponse toResponse(Course course) {
        return CourseResponse.builder()
                .id(course.getId())
                .title(course.getTitle())
                .description(course.getDescription())
                .category(course.getCategory())
                .duration(course.getDuration())
                .difficulty(course.getDifficulty())
                .createdBy(course.getCreator() != null ? course.getCreator().getId() : null)
                .build();
    }
}
