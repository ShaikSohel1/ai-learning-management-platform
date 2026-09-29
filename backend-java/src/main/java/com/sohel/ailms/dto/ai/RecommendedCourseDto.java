package com.sohel.ailms.dto.ai;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecommendedCourseDto {

    private String title;
    private String description;

    @Builder.Default
    private String category = "General";

    @Builder.Default
    private String difficulty = "Beginner";

    private String reason;
}
