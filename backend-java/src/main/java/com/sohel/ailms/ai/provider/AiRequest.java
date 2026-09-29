package com.sohel.ailms.ai.provider;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiRequest {

    private String prompt;
    private String systemInstruction;
    private String targetModel;

    @Builder.Default
    private boolean jsonMode = false;
}
