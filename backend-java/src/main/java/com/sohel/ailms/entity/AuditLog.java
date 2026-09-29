package com.sohel.ailms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "agent_name", nullable = false, length = 100)
    private String agentName;

    @Column(name = "tool_name", nullable = false, length = 100)
    private String toolName;

    @Column(nullable = false, length = 50)
    @Builder.Default
    private String status = "SUCCESS";

    @Column(name = "execution_time_ms")
    @Builder.Default
    private Double executionTimeMs = 0.0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}
