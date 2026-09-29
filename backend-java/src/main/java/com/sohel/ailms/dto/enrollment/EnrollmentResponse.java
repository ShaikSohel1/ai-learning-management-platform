package com.sohel.ailms.dto.enrollment;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sohel.ailms.dto.course.CourseResponse;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnrollmentResponse {

    private Integer id;

    @JsonProperty("user_id")
    private Integer userId;

    @JsonProperty("course_id")
    private Integer courseId;

    private String status;

    @JsonProperty("progress_percentage")
    private Integer progressPercentage;

    @JsonProperty("started_at")
    private Instant startedAt;

    @JsonProperty("completed_at")
    private Instant completedAt;

    @JsonProperty("certificate_generated")
    private Boolean certificateGenerated;

    @JsonProperty("created_at")
    private Instant createdAt;

    @JsonProperty("updated_at")
    private Instant updatedAt;

    private CourseResponse course;

    private CertificateResponse certificate;
}
