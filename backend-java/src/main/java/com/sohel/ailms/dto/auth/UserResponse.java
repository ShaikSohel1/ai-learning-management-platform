package com.sohel.ailms.dto.auth;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {

    private Integer id;
    private String name;
    private String email;
    private String role;
    private String department;
    private String designation;

    @JsonProperty("is_active")
    @Builder.Default
    private Boolean isActive = true;
}
