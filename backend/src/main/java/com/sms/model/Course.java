package com.sms.model;

import java.time.LocalDateTime;

/**
 * Course domain model
 */
public class Course {
    private Integer id;
    private String name;
    private String department;
    private Integer durationYears;
    private LocalDateTime createdAt;

    public Course() {}

    public Course(Integer id, String name, String department, Integer durationYears) {
        this.id = id;
        this.name = name;
        this.department = department;
        this.durationYears = durationYears;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public Integer getDurationYears() { return durationYears; }
    public void setDurationYears(Integer durationYears) { this.durationYears = durationYears; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
