package com.sohel.ailms.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class CalendarService {

    private static final DateTimeFormatter ICS_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'")
            .withZone(ZoneOffset.UTC);

    public Map<String, Object> generateStudyPlan(String courseTitle, int weeks) {
        Instant startDate = Instant.now();
        List<Map<String, Object>> sessions = new ArrayList<>();

        DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);

        for (int w = 1; w <= weeks; w++) {
            Instant sessionDate = startDate.plus((long) (w - 1) * 7 + 1, ChronoUnit.DAYS);
            Map<String, Object> session = new HashMap<>();
            session.put("week", w);
            session.put("title", "Week " + w + ": " + courseTitle + " Mastery");
            session.put("date", dayFormatter.format(sessionDate));
            session.put("duration_minutes", 90);
            session.put("agenda", "Complete Module " + w + " video lessons and practical lab exercises.");
            sessions.add(session);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("course_title", courseTitle);
        result.put("total_weeks", weeks);
        result.put("total_sessions", sessions.size());
        result.put("sessions", sessions);
        return result;
    }

    public String exportIcsCalendar(String courseTitle, String userName) {
        Instant now = Instant.now();
        String dtStamp = ICS_DATE_FORMAT.format(now);
        String dtStart = ICS_DATE_FORMAT.format(now.plus(1, ChronoUnit.DAYS));
        String dtEnd = ICS_DATE_FORMAT.format(now.plus(1, ChronoUnit.DAYS).plus(2, ChronoUnit.HOURS));
        String safeCourseTitle = sanitizeIcsText(courseTitle != null && !courseTitle.isBlank() ? courseTitle : "Backend Architecture");
        String safeUserName = sanitizeIcsText(userName != null && !userName.isBlank() ? userName : "Learner");

        List<String> lines = List.of(
                "BEGIN:VCALENDAR",
                "VERSION:2.0",
                "PRODID:-//AI LMS Enterprise Action Assistant//EN",
                "CALSCALE:GREGORIAN",
                "METHOD:PUBLISH",
                "BEGIN:VEVENT",
                "UID:lms-session-" + now.toEpochMilli() + "@ailms.enterprise",
                "DTSTAMP:" + dtStamp,
                "DTSTART:" + dtStart,
                "DTEND:" + dtEnd,
                "SUMMARY:📚 AI LMS Study Session: " + safeCourseTitle,
                "DESCRIPTION:Scheduled learning session for " + safeUserName + " on course '" + safeCourseTitle + "'.",
                "STATUS:CONFIRMED",
                "END:VEVENT",
                "END:VCALENDAR"
        );

        return String.join("\r\n", lines);
    }

    private String sanitizeIcsText(String value) {
        return value
                .replace("\r", " ")
                .replace("\n", " ")
                .replace("\\", "\\\\")
                .replace(";", "\\;")
                .replace(",", "\\,")
                .trim();
    }
}
