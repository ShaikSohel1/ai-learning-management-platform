package com.sohel.ailms.service;

import com.sohel.ailms.dto.course.CourseCreateRequest;
import com.sohel.ailms.dto.course.CourseResponse;
import com.sohel.ailms.entity.Course;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.repository.CourseRepository;
import com.sohel.ailms.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CourseService courseService;

    private User instructor;
    private Course course;

    @BeforeEach
    void setUp() {
        instructor = User.builder()
                .id(10)
                .email("prof@university.edu")
                .name("Professor Smith")
                .role("Instructor")
                .build();

        course = Course.builder()
                .id(101)
                .title("Advanced Spring Boot & Microservices")
                .description("Build production grade microservices")
                .category("Backend Engineering")
                .difficulty("Advanced")
                .duration(20)
                .creator(instructor)
                .lessons(new ArrayList<>())
                .build();
    }

    @Test
    @DisplayName("Should retrieve course catalog")
    void getAllCourses_Success() {
        Page<Course> page = new PageImpl<>(List.of(course));
        when(courseRepository.findCoursesFiltered(any(), any(), any(), any(Pageable.class))).thenReturn(page);

        List<CourseResponse> result = courseService.getAllCourses(null, null, null, "id", 1, 10);

        assertThat(result).isNotNull();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTitle()).isEqualTo("Advanced Spring Boot & Microservices");
    }

    @Test
    @DisplayName("Should retrieve single course by ID")
    void getCourseById_Success() {
        when(courseRepository.findById(101)).thenReturn(Optional.of(course));

        CourseResponse detail = courseService.getCourseById(101);

        assertThat(detail).isNotNull();
        assertThat(detail.getId()).isEqualTo(101);
        assertThat(detail.getTitle()).isEqualTo("Advanced Spring Boot & Microservices");
        assertThat(detail.getCreatedBy()).isEqualTo(10);
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when course does not exist")
    void getCourseById_NotFound_ThrowsException() {
        when(courseRepository.findById(999)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> courseService.getCourseById(999))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Course not found with ID: 999");
    }

    @Test
    @DisplayName("Should successfully create a course for instructor")
    void createCourse_Success() {
        CourseCreateRequest request = CourseCreateRequest.builder()
                .title("Docker & Kubernetes for Developers")
                .description("Container orchestration fundamentals")
                .category("DevOps")
                .difficulty("Intermediate")
                .duration(15)
                .build();

        when(courseRepository.existsByTitle("Docker & Kubernetes for Developers")).thenReturn(false);
        when(userRepository.findById(10)).thenReturn(Optional.of(instructor));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> {
            Course saved = invocation.getArgument(0);
            saved.setId(102);
            return saved;
        });

        CourseResponse created = courseService.createCourse(request, 10);

        assertThat(created).isNotNull();
        assertThat(created.getTitle()).isEqualTo("Docker & Kubernetes for Developers");
        verify(courseRepository, times(1)).save(any(Course.class));
    }
}
