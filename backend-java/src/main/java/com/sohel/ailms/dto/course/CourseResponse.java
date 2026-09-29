package com.sohel.ailms.dto.course;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseResponse {

    private Integer id;
    private String title;
    private String description;
    private String category;
    private Integer duration;
    private String difficulty;

    @JsonProperty("created_by")
    private Integer createdBy;
}
