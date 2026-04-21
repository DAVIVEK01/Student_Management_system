package com.sms.model;

import java.time.LocalDateTime;

/**
 * Student domain model
 */
public class Student {
    private Integer id;
    private String name;
    private String email;
    private Integer courseId;
    private String courseName; // joined from courses table
    private Integer year;
    private Double marks;
    private String phone;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructors
    public Student() {}

    public Student(Integer id, String name, String email, Integer courseId,
                   Integer year, Double marks, String phone, String status) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.courseId = courseId;
        this.year = year;
        this.marks = marks;
        this.phone = phone;
        this.status = status;
    }

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Integer getCourseId() { return courseId; }
    public void setCourseId(Integer courseId) { this.courseId = courseId; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }

    public Double getMarks() { return marks; }
    public void setMarks(Double marks) { this.marks = marks; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
