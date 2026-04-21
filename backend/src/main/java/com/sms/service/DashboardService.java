package com.sms.service;

import com.sms.dto.DTOs.DashboardStats;
import com.sms.model.ActivityLog;
import com.sms.model.Student;
import com.sms.repository.ActivityLogRepository;
import com.sms.repository.CourseRepository;
import com.sms.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Dashboard Service - aggregates stats for the dashboard
 */
@Service
public class DashboardService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final ActivityLogRepository activityLogRepository;

    public DashboardService(StudentRepository studentRepository,
                             CourseRepository courseRepository,
                             ActivityLogRepository activityLogRepository) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public DashboardStats getStats() {
        DashboardStats stats = new DashboardStats();

        // Basic counts
        stats.setTotalStudents(studentRepository.totalCount());
        stats.setAverageMarks(Math.round(studentRepository.averageMarks() * 100.0) / 100.0);
        stats.setActiveStudents(studentRepository.activeCount());
        stats.setTotalCourses(courseRepository.totalCount());

        // Top performers
        List<Student> topStudents = studentRepository.findTopPerformers(5);
        List<Map<String, Object>> topPerformers = new ArrayList<>();
        for (Student s : topStudents) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", s.getId());
            entry.put("name", s.getName());
            entry.put("course", s.getCourseName());
            entry.put("marks", s.getMarks());
            topPerformers.add(entry);
        }
        stats.setTopPerformers(topPerformers);

        // Course distribution
        stats.setCourseDistribution(courseRepository.getCourseDistribution());

        // Recent activity
        List<ActivityLog> logs = activityLogRepository.findRecent(10);
        List<Map<String, Object>> recentActivity = new ArrayList<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM d, yyyy HH:mm");
        for (ActivityLog log : logs) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", log.getId());
            entry.put("actionType", log.getActionType());
            entry.put("description", log.getDescription());
            entry.put("performedBy", log.getPerformedByName());
            entry.put("createdAt", log.getCreatedAt() != null ? log.getCreatedAt().format(fmt) : "");
            recentActivity.add(entry);
        }
        stats.setRecentActivity(recentActivity);

        // Marks distribution (grade bands)
        stats.setMarksDistribution(buildMarksDistribution());

        return stats;
    }

    private List<Map<String, Object>> buildMarksDistribution() {
        // Using JDBC query directly via studentRepository's jdbcTemplate
        String[] grades = {"90-100", "75-89", "60-74", "45-59", "0-44"};
        double[][] ranges = {{90, 100}, {75, 89.99}, {60, 74.99}, {45, 59.99}, {0, 44.99}};
        String[] labels = {"A (90-100)", "B (75-89)", "C (60-74)", "D (45-59)", "F (0-44)"};

        List<Map<String, Object>> distribution = new ArrayList<>();
        for (int i = 0; i < grades.length; i++) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("grade", grades[i]);
            entry.put("label", labels[i]);
            // We use count query with range filter
            long cnt = studentRepository.count(null, null, null, ranges[i][0], ranges[i][1]);
            entry.put("count", cnt);
            distribution.add(entry);
        }
        return distribution;
    }
}
