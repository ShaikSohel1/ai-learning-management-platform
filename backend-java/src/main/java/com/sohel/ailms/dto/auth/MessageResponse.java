package com.sohel.ailms.dto.auth;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MessageResponse {

    private Boolean success;
    private String message;
    private Integer id;
    private String email;
    private String user;
    private Boolean valid;
    private String reason;
}
