package com.sohel.ailms.service;

import com.sohel.ailms.entity.Enrollment;
import com.sohel.ailms.repository.EnrollmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.StringWriter;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final EnrollmentRepository enrollmentRepository;
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);

    @Transactional(readOnly = true)
    public String generateProgressCsv(Integer userId, String userName) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserIdWithCourse(userId);

        StringWriter sw = new StringWriter();
        sw.write("Enrollment ID,User Name,Course Title,Category,Difficulty,Status,Progress %,Started At,Completed At\n");

        for (Enrollment e : enrollments) {
            String courseTitle = e.getCourse() != null ? escapeCsv(e.getCourse().getTitle()) : "Unknown";
            String category = e.getCourse() != null && e.getCourse().getCategory() != null ? escapeCsv(e.getCourse().getCategory()) : "";
            String difficulty = e.getCourse() != null && e.getCourse().getDifficulty() != null ? escapeCsv(e.getCourse().getDifficulty()) : "";
            String startedAt = e.getStartedAt() != null ? DATE_FORMAT.format(e.getStartedAt()) : "N/A";
            String completedAt = e.getCompletedAt() != null ? DATE_FORMAT.format(e.getCompletedAt()) : "N/A";

            sw.write(String.format("%d,%s,%s,%s,%s,%s,%d%%,%s,%s\n",
                    e.getId(),
                    escapeCsv(userName != null ? userName : "Learner"),
                    courseTitle,
                    category,
                    difficulty,
                    e.getStatus(),
                    e.getProgressPercentage(),
                    startedAt,
                    completedAt
            ));
        }

        return sw.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        String sanitized = value;
        if (!sanitized.isEmpty()) {
            char first = sanitized.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                sanitized = "'" + sanitized;
            }
        }
        if (sanitized.contains(",") || sanitized.contains("\"") || sanitized.contains("\n") || sanitized.contains("\r")) {
            return "\"" + sanitized.replace("\"", "\"\"") + "\"";
        }
        return sanitized;
    }
}
