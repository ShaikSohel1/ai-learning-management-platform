package com.sohel.ailms.dto.enrollment;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnrollmentCreateRequest {

    @NotNull(message = "Course ID is required")
    @JsonProperty("course_id")
    private Integer courseId;
}
