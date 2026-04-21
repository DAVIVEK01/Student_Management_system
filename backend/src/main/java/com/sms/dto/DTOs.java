package com.sms.dto;

import jakarta.validation.constraints.*;
import java.util.List;
import java.util.Map;

/**
 * Data Transfer Objects for Student Management System
 */
public class DTOs {

    // ─── Auth DTOs ───────────────────────────────────────────
    public static class LoginRequest {
        @NotBlank(message = "Username is required")
        private String username;

        @NotBlank(message = "Password is required")
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class LoginResponse {
        private String token;
        private String username;
        private String fullName;
        private String role;

        public LoginResponse(String token, String username, String fullName, String role) {
            this.token = token;
            this.username = username;
            this.fullName = fullName;
            this.role = role;
        }

        public String getToken() { return token; }
        public String getUsername() { return username; }
        public String getFullName() { return fullName; }
        public String getRole() { return role; }
    }

    // ─── Student DTOs ─────────────────────────────────────────
    public static class StudentRequest {
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotNull(message = "Course is required")
        private Integer courseId;

        @NotNull(message = "Year is required")
        @Min(value = 1, message = "Year must be at least 1")
        @Max(value = 6, message = "Year cannot exceed 6")
        private Integer year;

        @NotNull(message = "Marks are required")
        @DecimalMin(value = "0.0", message = "Marks cannot be negative")
        @DecimalMax(value = "100.0", message = "Marks cannot exceed 100")
        private Double marks;

        private String phone;
        private String status = "ACTIVE";

        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public Integer getCourseId() { return courseId; }
        public void setCourseId(Integer courseId) { this.courseId = courseId; }
        public Integer getYear() { return year; }
        public void setYear(Integer year) { this.year = year; }
        public Double getMarks() { return marks; }
        public void setMarks(Double marks) { this.marks = marks; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    // ─── Dashboard DTO ─────────────────────────────────────────
    public static class DashboardStats {
        private long totalStudents;
        private double averageMarks;
        private long activeStudents;
        private long totalCourses;
        private List<Map<String, Object>> topPerformers;
        private List<Map<String, Object>> courseDistribution;
        private List<Map<String, Object>> recentActivity;
        private List<Map<String, Object>> marksDistribution;

        // Getters and Setters
        public long getTotalStudents() { return totalStudents; }
        public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }
        public double getAverageMarks() { return averageMarks; }
        public void setAverageMarks(double averageMarks) { this.averageMarks = averageMarks; }
        public long getActiveStudents() { return activeStudents; }
        public void setActiveStudents(long activeStudents) { this.activeStudents = activeStudents; }
        public long getTotalCourses() { return totalCourses; }
        public void setTotalCourses(long totalCourses) { this.totalCourses = totalCourses; }
        public List<Map<String, Object>> getTopPerformers() { return topPerformers; }
        public void setTopPerformers(List<Map<String, Object>> topPerformers) { this.topPerformers = topPerformers; }
        public List<Map<String, Object>> getCourseDistribution() { return courseDistribution; }
        public void setCourseDistribution(List<Map<String, Object>> courseDistribution) { this.courseDistribution = courseDistribution; }
        public List<Map<String, Object>> getRecentActivity() { return recentActivity; }
        public void setRecentActivity(List<Map<String, Object>> recentActivity) { this.recentActivity = recentActivity; }
        public List<Map<String, Object>> getMarksDistribution() { return marksDistribution; }
        public void setMarksDistribution(List<Map<String, Object>> marksDistribution) { this.marksDistribution = marksDistribution; }
    }

    // ─── API Response Wrapper ──────────────────────────────────
    public static class ApiResponse<T> {
        private boolean success;
        private String message;
        private T data;
        private long timestamp;

        public ApiResponse(boolean success, String message, T data) {
            this.success = success;
            this.message = message;
            this.data = data;
            this.timestamp = System.currentTimeMillis();
        }

        public static <T> ApiResponse<T> success(String message, T data) {
            return new ApiResponse<>(true, message, data);
        }

        public static <T> ApiResponse<T> error(String message) {
            return new ApiResponse<>(false, message, null);
        }

        public boolean isSuccess() { return success; }
        public String getMessage() { return message; }
        public T getData() { return data; }
        public long getTimestamp() { return timestamp; }
    }

    // ─── Paginated Response ────────────────────────────────────
    public static class PagedResponse<T> {
        private List<T> content;
        private int page;
        private int size;
        private long totalElements;
        private int totalPages;

        public PagedResponse(List<T> content, int page, int size, long totalElements) {
            this.content = content;
            this.page = page;
            this.size = size;
            this.totalElements = totalElements;
            this.totalPages = (int) Math.ceil((double) totalElements / size);
        }

        public List<T> getContent() { return content; }
        public int getPage() { return page; }
        public int getSize() { return size; }
        public long getTotalElements() { return totalElements; }
        public int getTotalPages() { return totalPages; }
    }
}
