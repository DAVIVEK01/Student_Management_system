package com.sms.controller;

import com.sms.dto.DTOs.*;
import com.sms.model.Student;
import com.sms.service.StudentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Student Controller - CRUD endpoints for students
 */
@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<Student>>> getStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String course,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Double minMarks,
            @RequestParam(required = false) Double maxMarks,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        PagedResponse<Student> result = studentService.getStudents(
            search, course, year, minMarks, maxMarks, page, size);
        return ResponseEntity.ok(ApiResponse.success("Students retrieved", result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Student>> getStudent(@PathVariable int id) {
        Student student = studentService.getStudentById(id);
        return ResponseEntity.ok(ApiResponse.success("Student retrieved", student));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Student>> createStudent(
            @Valid @RequestBody StudentRequest request,
            HttpServletRequest httpRequest) {
        Integer adminId = (Integer) httpRequest.getAttribute("adminId");
        Student student = studentService.createStudent(request, adminId);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Student created successfully", student));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Student>> updateStudent(
            @PathVariable int id,
            @Valid @RequestBody StudentRequest request,
            HttpServletRequest httpRequest) {
        Integer adminId = (Integer) httpRequest.getAttribute("adminId");
        Student student = studentService.updateStudent(id, request, adminId);
        return ResponseEntity.ok(ApiResponse.success("Student updated successfully", student));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteStudent(
            @PathVariable int id,
            HttpServletRequest httpRequest) {
        Integer adminId = (Integer) httpRequest.getAttribute("adminId");
        studentService.deleteStudent(id, adminId);
        return ResponseEntity.ok(ApiResponse.success("Student deleted successfully", null));
    }
}
