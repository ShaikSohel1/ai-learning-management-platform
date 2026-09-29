package com.sohel.ailms.dto.notification;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationResponse {

    private Integer id;

    @JsonProperty("user_id")
    private Integer userId;

    private String title;
    private String message;

    @JsonProperty("notification_type")
    private String notificationType;

    @JsonProperty("is_read")
    private Boolean isRead;

    @JsonProperty("created_at")
    private String createdAt;
}
