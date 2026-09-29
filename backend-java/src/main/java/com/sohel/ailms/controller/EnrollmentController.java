package com.sohel.ailms.controller;

import com.sohel.ailms.dto.enrollment.CertificateResponse;
import com.sohel.ailms.dto.enrollment.EnrollmentCreateRequest;
import com.sohel.ailms.dto.enrollment.EnrollmentResponse;
import com.sohel.ailms.dto.enrollment.ProgressUpdateRequest;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.EnrollmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/enrollments", "/api/enrollments"})
@Tag(name = "Enrollments", description = "Student enrollments, progress tracking, and certificate issuance")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @GetMapping("")
    @Operation(summary = "Get authenticated user's enrolled courses")
    public List<EnrollmentResponse> getMyEnrollments(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return enrollmentService.getUserEnrollments(userDetails.getId());
    }

    @GetMapping("/{enrollment_id}")
    @Operation(summary = "Get details of a specific enrollment")
    public EnrollmentResponse getEnrollmentDetails(
            @PathVariable("enrollment_id") Integer enrollmentId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return enrollmentService.getEnrollmentById(enrollmentId, userDetails.getId());
    }

    @PostMapping("")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enroll current user in a course")
    public EnrollmentResponse enrollInCourse(
            @Valid @RequestBody EnrollmentCreateRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return enrollmentService.enrollUser(userDetails.getId(), payload.getCourseId());
    }

    @PutMapping("/{enrollment_id}/progress")
    @Operation(summary = "Update course progress percentage (0 - 100%)")
    public EnrollmentResponse updateProgress(
            @PathVariable("enrollment_id") Integer enrollmentId,
            @Valid @RequestBody ProgressUpdateRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return enrollmentService.updateProgress(enrollmentId, userDetails.getId(), payload.getProgressPercentage());
    }

    @PutMapping("/{enrollment_id}/complete")
    @Operation(summary = "Mark enrollment as 100% completed and issue certificate")
    public EnrollmentResponse markCourseComplete(
            @PathVariable("enrollment_id") Integer enrollmentId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return enrollmentService.completeEnrollment(enrollmentId, userDetails.getId());
    }

    @GetMapping("/{enrollment_id}/certificate")
    @Operation(summary = "Get issued certificate for completed course")
    public CertificateResponse getCertificate(
            @PathVariable("enrollment_id") Integer enrollmentId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return enrollmentService.getCertificateForEnrollment(enrollmentId, userDetails.getId());
    }

    @DeleteMapping("/{enrollment_id}")
    @Operation(summary = "Remove a course enrollment")
    public Map<String, String> removeEnrollment(
            @PathVariable("enrollment_id") Integer enrollmentId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        enrollmentService.deleteEnrollment(enrollmentId, userDetails.getId());
        return Map.of("message", "Enrollment removed successfully.");
    }
}
