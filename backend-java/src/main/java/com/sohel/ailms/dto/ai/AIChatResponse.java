package com.sohel.ailms.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIChatResponse {

    private String response;

    @JsonProperty("history_length")
    private Integer historyLength;
}
