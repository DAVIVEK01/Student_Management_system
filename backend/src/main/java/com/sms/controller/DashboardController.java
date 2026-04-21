package com.sms.controller;

import com.sms.dto.DTOs.*;
import com.sms.model.Course;
import com.sms.repository.CourseRepository;
import com.sms.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Dashboard Controller - stats and course listing
 */
@RestController
@RequestMapping("/api")
public class DashboardController {

    private final DashboardService dashboardService;
    private final CourseRepository courseRepository;

    public DashboardController(DashboardService dashboardService,
                                CourseRepository courseRepository) {
        this.dashboardService = dashboardService;
        this.courseRepository = courseRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStats>> getDashboard() {
        DashboardStats stats = dashboardService.getStats();
        return ResponseEntity.ok(ApiResponse.success("Dashboard data retrieved", stats));
    }

    @GetMapping("/courses")
    public ResponseEntity<ApiResponse<List<Course>>> getCourses() {
        List<Course> courses = courseRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Courses retrieved", courses));
    }
}
