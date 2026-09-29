package com.sohel.ailms.controller;

import com.sohel.ailms.dto.notification.NotificationCreateRequest;
import com.sohel.ailms.dto.notification.NotificationResponse;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/notifications", "/api/notifications"})
@Tag(name = "Notification Center", description = "User alert notifications and reminders")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("")
    @Operation(summary = "Get user notifications list")
    public List<NotificationResponse> getNotifications(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return notificationService.getUserNotifications(userDetails.getId());
    }

    @PostMapping("")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create notification")
    public NotificationResponse createNotification(
            @Valid @RequestBody NotificationCreateRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return notificationService.createNotification(
                userDetails.getId(),
                payload.getTitle(),
                payload.getMessage(),
                payload.getNotificationType()
        );
    }

    @PutMapping("/{notification_id}/read")
    @Operation(summary = "Mark notification as read")
    public Map<String, Object> markAsRead(
            @PathVariable("notification_id") Integer notificationId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        boolean success = notificationService.markAsRead(notificationId, userDetails.getId());
        if (!success) {
            throw new ResourceNotFoundException("Notification not found.");
        }
        return Map.of("success", true, "message", "Notification marked as read.");
    }

    @DeleteMapping("/{notification_id}")
    @Operation(summary = "Delete notification")
    public Map<String, Object> deleteNotification(
            @PathVariable("notification_id") Integer notificationId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        boolean success = notificationService.deleteNotification(notificationId, userDetails.getId());
        if (!success) {
            throw new ResourceNotFoundException("Notification not found.");
        }
        return Map.of("success", true, "message", "Notification deleted.");
    }
}
