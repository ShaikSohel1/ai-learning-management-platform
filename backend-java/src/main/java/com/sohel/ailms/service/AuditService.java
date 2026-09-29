package com.sohel.ailms.service;

import com.sohel.ailms.entity.AuditLog;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.repository.AuditLogRepository;
import com.sohel.ailms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public AuditLog logExecution(
            Integer userId,
            String agentName,
            String toolName,
            Double executionTimeMs,
            String status
    ) {
        User user = userRepository.getReferenceById(userId);

        AuditLog log = AuditLog.builder()
                .user(user)
                .agentName(agentName)
                .toolName(toolName)
                .executionTimeMs(executionTimeMs != null ? executionTimeMs : 0.0)
                .status(status != null ? status : "SUCCESS")
                .build();

        return auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getUserAuditLogs(Integer userId) {
        return auditLogRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 30));
    }
}
