package com.sohel.ailms.service;

import com.sohel.ailms.dto.course.CourseResponse;
import com.sohel.ailms.dto.enrollment.CertificateResponse;
import com.sohel.ailms.dto.enrollment.EnrollmentResponse;
import com.sohel.ailms.entity.Certificate;
import com.sohel.ailms.entity.Course;
import com.sohel.ailms.entity.Enrollment;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.BadRequestException;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.repository.CertificateRepository;
import com.sohel.ailms.repository.CourseRepository;
import com.sohel.ailms.repository.EnrollmentRepository;
import com.sohel.ailms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private static final Logger log = LoggerFactory.getLogger(EnrollmentService.class);

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final CertificateRepository certificateRepository;

    @Transactional
    public EnrollmentResponse enrollUser(Integer userId, Integer courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course with ID " + courseId + " not found."));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User with ID " + userId + " not found."));

        if (enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new BadRequestException("User is already enrolled in this course.");
        }

        Enrollment enrollment = Enrollment.builder()
                .user(user)
                .course(course)
                .status("NOT_STARTED")
                .progressPercentage(0)
                .startedAt(Instant.now())
                .certificateGenerated(false)
                .build();

        Enrollment saved = enrollmentRepository.save(enrollment);
        log.info("User ID {} successfully enrolled in Course ID {}", userId, courseId);
        return toResponse(saved, null);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getUserEnrollments(Integer userId) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserIdWithCourse(userId);
        boolean hasCertificates = enrollments.stream().anyMatch(e -> Boolean.TRUE.equals(e.getCertificateGenerated()));
        Map<Integer, Certificate> certsByCourseId = hasCertificates
                ? certificateRepository.findByUserIdWithCourse(userId).stream()
                        .filter(c -> c.getCourse() != null)
                        .collect(Collectors.toMap(c -> c.getCourse().getId(), Function.identity(), (a, b) -> a))
                : Map.of();

        return enrollments.stream().map(e -> {
            Certificate cert = null;
            if (Boolean.TRUE.equals(e.getCertificateGenerated()) && e.getCourse() != null) {
                cert = certsByCourseId.get(e.getCourse().getId());
            }
            return toResponse(e, cert);
        }).toList();
    }

    @Transactional(readOnly = true)
    public EnrollmentResponse getEnrollmentById(Integer enrollmentId, Integer userId) {
        Enrollment enrollment = enrollmentRepository.findByIdAndUserId(enrollmentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment record not found."));

        Certificate cert = null;
        if (Boolean.TRUE.equals(enrollment.getCertificateGenerated())) {
            cert = certificateRepository.findByUserIdAndCourseId(userId, enrollment.getCourse().getId()).orElse(null);
        }

        return toResponse(enrollment, cert);
    }

    @Transactional
    public EnrollmentResponse updateProgress(Integer enrollmentId, Integer userId, Integer progressPercentage) {
        Enrollment enrollment = enrollmentRepository.findByIdAndUserId(enrollmentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment record not found."));

        enrollment.setProgressPercentage(progressPercentage);

        if (progressPercentage > 0 && "NOT_STARTED".equals(enrollment.getStatus())) {
            enrollment.setStatus("IN_PROGRESS");
            log.info("Enrollment ID {} status auto-updated to IN_PROGRESS", enrollmentId);
        }

        Certificate cert = null;
        if (progressPercentage >= 100) {
            enrollment.setProgressPercentage(100);
            enrollment.setStatus("COMPLETED");
            if (enrollment.getCompletedAt() == null) {
                enrollment.setCompletedAt(Instant.now());
            }

            cert = generateCertificateInternal(userRepository.getReferenceById(userId), enrollment.getCourse());
            enrollment.setCertificateGenerated(true);
        }

        Enrollment saved = enrollmentRepository.save(enrollment);
        return toResponse(saved, cert);
    }

    @Transactional
    public EnrollmentResponse completeEnrollment(Integer enrollmentId, Integer userId) {
        return updateProgress(enrollmentId, userId, 100);
    }

    @Transactional
    public CertificateResponse getCertificateForEnrollment(Integer enrollmentId, Integer userId) {
        Enrollment enrollment = enrollmentRepository.findByIdAndUserId(enrollmentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment record not found."));

        if (!"COMPLETED".equalsIgnoreCase(enrollment.getStatus())) {
            throw new BadRequestException("Certificate is only available for completed courses.");
        }

        Certificate cert = certificateRepository.findByUserIdAndCourseId(userId, enrollment.getCourse().getId())
                .orElseGet(() -> {
                    Certificate generated = generateCertificateInternal(enrollment.getUser(), enrollment.getCourse());
                    enrollment.setCertificateGenerated(true);
                    enrollmentRepository.save(enrollment);
                    return generated;
                });

        return toCertificateResponse(cert, enrollment.getUser().getName(), enrollment.getCourse().getTitle());
    }

    @Transactional
    public void deleteEnrollment(Integer enrollmentId, Integer userId) {
        Enrollment enrollment = enrollmentRepository.findByIdAndUserId(enrollmentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment record not found."));
        enrollmentRepository.delete(enrollment);
        log.info("Enrollment ID {} deleted by User ID {}", enrollmentId, userId);
    }

    private Certificate generateCertificateInternal(User user, Course course) {
        var existing = certificateRepository.findByUserIdAndCourseId(user.getId(), course.getId());
        if (existing.isPresent()) {
            return existing.get();
        }

        String certNumber = String.format("CERT-%d-%d-%s",
                user.getId(), course.getId(), UUID.randomUUID().toString().substring(0, 6).toUpperCase());

        Certificate cert = Certificate.builder()
                .user(user)
                .course(course)
                .certificateNumber(certNumber)
                .issuedAt(Instant.now())
                .certificateUrl("/certificates/" + certNumber)
                .build();

        Certificate saved = certificateRepository.save(cert);
        log.info("Generated Certificate {} for User ID {}, Course ID {}", certNumber, user.getId(), course.getId());
        return saved;
    }

    private EnrollmentResponse toResponse(Enrollment e, Certificate cert) {
        CourseResponse courseDto = null;
        if (e.getCourse() != null) {
            courseDto = CourseResponse.builder()
                    .id(e.getCourse().getId())
                    .title(e.getCourse().getTitle())
                    .description(e.getCourse().getDescription())
                    .category(e.getCourse().getCategory())
                    .duration(e.getCourse().getDuration())
                    .difficulty(e.getCourse().getDifficulty())
                    .createdBy(e.getCourse().getCreator() != null ? e.getCourse().getCreator().getId() : null)
                    .build();
        }

        CertificateResponse certDto = null;
        if (cert != null) {
            certDto = toCertificateResponse(cert, e.getUser().getName(), e.getCourse() != null ? e.getCourse().getTitle() : null);
        }

        return EnrollmentResponse.builder()
                .id(e.getId())
                .userId(e.getUser().getId())
                .courseId(e.getCourse() != null ? e.getCourse().getId() : null)
                .status(e.getStatus())
                .progressPercentage(e.getProgressPercentage())
                .startedAt(e.getStartedAt())
                .completedAt(e.getCompletedAt())
                .certificateGenerated(e.getCertificateGenerated())
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .course(courseDto)
                .certificate(certDto)
                .build();
    }

    private CertificateResponse toCertificateResponse(Certificate cert, String userName, String courseTitle) {
        return CertificateResponse.builder()
                .id(cert.getId())
                .userId(cert.getUser().getId())
                .courseId(cert.getCourse().getId())
                .certificateNumber(cert.getCertificateNumber())
                .userName(userName)
                .courseTitle(courseTitle)
                .issuedAt(cert.getIssuedAt())
                .certificateUrl(cert.getCertificateUrl())
                .build();
    }
}
