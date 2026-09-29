package com.sohel.ailms.service;

import com.sohel.ailms.dto.notification.NotificationResponse;
import com.sohel.ailms.entity.Notification;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.repository.NotificationRepository;
import com.sohel.ailms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUserNotifications(Integer userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public NotificationResponse createNotification(Integer userId, String title, String message, String notificationType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .notificationType(notificationType != null ? notificationType : "INFO")
                .isRead(false)
                .build();

        Notification saved = notificationRepository.save(notification);
        return toResponse(saved);
    }

    @Transactional
    public boolean markAsRead(Integer notificationId, Integer userId) {
        var opt = notificationRepository.findByIdAndUserId(notificationId, userId);
        if (opt.isPresent()) {
            Notification notif = opt.get();
            notif.setIsRead(true);
            notificationRepository.save(notif);
            return true;
        }
        return false;
    }

    @Transactional
    public boolean deleteNotification(Integer notificationId, Integer userId) {
        var opt = notificationRepository.findByIdAndUserId(notificationId, userId);
        if (opt.isPresent()) {
            notificationRepository.delete(opt.get());
            return true;
        }
        return false;
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .userId(n.getUser().getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .notificationType(n.getNotificationType())
                .isRead(n.getIsRead())
                .createdAt(n.getCreatedAt() != null ? n.getCreatedAt().toString() : "")
                .build();
    }
}
