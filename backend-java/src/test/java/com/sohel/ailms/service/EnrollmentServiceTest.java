package com.sohel.ailms.service;

import com.sohel.ailms.dto.enrollment.CertificateResponse;
import com.sohel.ailms.dto.enrollment.EnrollmentResponse;
import com.sohel.ailms.entity.Certificate;
import com.sohel.ailms.entity.Course;
import com.sohel.ailms.entity.Enrollment;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.BadRequestException;
import com.sohel.ailms.repository.CertificateRepository;
import com.sohel.ailms.repository.CourseRepository;
import com.sohel.ailms.repository.EnrollmentRepository;
import com.sohel.ailms.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CertificateRepository certificateRepository;

    @InjectMocks
    private EnrollmentService enrollmentService;

    private User student;
    private Course course;
    private Enrollment enrollment;

    @BeforeEach
    void setUp() {
        student = User.builder()
                .id(1)
                .name("Alex Learner")
                .email("learner@ailms.com")
                .role("User")
                .build();

        course = Course.builder()
                .id(100)
                .title("System Design 101")
                .lessons(new ArrayList<>())
                .build();

        enrollment = Enrollment.builder()
                .id(50)
                .user(student)
                .course(course)
                .progressPercentage(0)
                .status("NOT_STARTED")
                .startedAt(Instant.now())
                .certificateGenerated(false)
                .build();
    }

    @Test
    @DisplayName("Should successfully enroll student in course")
    void enroll_Success() {
        when(courseRepository.findById(100)).thenReturn(Optional.of(course));
        when(userRepository.findById(1)).thenReturn(Optional.of(student));
        when(enrollmentRepository.existsByUserIdAndCourseId(1, 100)).thenReturn(false);
        when(enrollmentRepository.save(any(Enrollment.class))).thenReturn(enrollment);

        EnrollmentResponse result = enrollmentService.enrollUser(1, 100);

        assertThat(result).isNotNull();
        assertThat(result.getCourseId()).isEqualTo(100);
        assertThat(result.getUserId()).isEqualTo(1);
        verify(enrollmentRepository, times(1)).save(any(Enrollment.class));
    }

    @Test
    @DisplayName("Should throw BadRequestException when student is already enrolled")
    void enroll_AlreadyEnrolled_ThrowsBadRequest() {
        when(courseRepository.findById(100)).thenReturn(Optional.of(course));
        when(userRepository.findById(1)).thenReturn(Optional.of(student));
        when(enrollmentRepository.existsByUserIdAndCourseId(1, 100)).thenReturn(true);

        assertThatThrownBy(() -> enrollmentService.enrollUser(1, 100))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("already enrolled");

        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should issue certificate when course reaches 100% completion")
    void updateProgress_CompletesCourse_IssuesCertificate() {
        when(enrollmentRepository.findByIdAndUserId(50, 1)).thenReturn(Optional.of(enrollment));
        when(enrollmentRepository.save(any(Enrollment.class))).thenReturn(enrollment);
        when(userRepository.getReferenceById(1)).thenReturn(student);
        when(certificateRepository.findByUserIdAndCourseId(1, 100)).thenReturn(Optional.empty());
        when(certificateRepository.save(any(Certificate.class))).thenAnswer(invocation -> {
            Certificate cert = invocation.getArgument(0);
            cert.setId(88);
            return cert;
        });

        EnrollmentResponse updated = enrollmentService.updateProgress(50, 1, 100);

        assertThat(updated.getStatus()).isEqualTo("COMPLETED");
        assertThat(updated.getProgressPercentage()).isEqualTo(100);
        assertThat(updated.getCertificate()).isNotNull();
        assertThat(updated.getCertificateGenerated()).isTrue();
        verify(certificateRepository, times(1)).save(any(Certificate.class));
    }
}
