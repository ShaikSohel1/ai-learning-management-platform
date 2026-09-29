package com.sohel.ailms.dto.enrollment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CertificateResponse {

    private Integer id;

    @JsonProperty("user_id")
    private Integer userId;

    @JsonProperty("course_id")
    private Integer courseId;

    @JsonProperty("certificate_number")
    private String certificateNumber;

    @JsonProperty("user_name")
    private String userName;

    @JsonProperty("course_title")
    private String courseTitle;

    @JsonProperty("issued_at")
    private Instant issuedAt;

    @JsonProperty("certificate_url")
    private String certificateUrl;
}
