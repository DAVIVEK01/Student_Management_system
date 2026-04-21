package com.sms.service;

import com.sms.dto.DTOs.*;
import com.sms.model.Student;
import com.sms.repository.ActivityLogRepository;
import com.sms.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Student Service - Business logic layer
 */
@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final ActivityLogRepository activityLogRepository;

    public StudentService(StudentRepository studentRepository,
                          ActivityLogRepository activityLogRepository) {
        this.studentRepository = studentRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public PagedResponse<Student> getStudents(String search, String course, Integer year,
                                               Double minMarks, Double maxMarks,
                                               int page, int size) {
        List<Student> students = studentRepository.findAll(search, course, year, minMarks, maxMarks, page, size);
        long total = studentRepository.count(search, course, year, minMarks, maxMarks);
        return new PagedResponse<>(students, page, size, total);
    }

    public Student getStudentById(int id) {
        return studentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
    }

    public Student createStudent(StudentRequest request, Integer adminId) {
        // Check email uniqueness
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("A student with email '" + request.getEmail() + "' already exists");
        }

        Student student = mapRequestToStudent(request);
        Student saved = studentRepository.insert(student);

        // Log activity
        activityLogRepository.log("CREATE", "students", saved.getId(),
            "Added student: " + saved.getName(), adminId);

        return studentRepository.findById(saved.getId()).orElse(saved);
    }

    public Student updateStudent(int id, StudentRequest request, Integer adminId) {
        // Ensure student exists
        Student existing = getStudentById(id);

        // Check email uniqueness (excluding current student)
        if (!existing.getEmail().equals(request.getEmail()) &&
            studentRepository.existsByEmailAndNotId(request.getEmail(), id)) {
            throw new RuntimeException("Email '" + request.getEmail() + "' is already in use");
        }

        Student student = mapRequestToStudent(request);
        int updated = studentRepository.update(id, student);

        if (updated == 0) {
            throw new RuntimeException("Failed to update student");
        }

        activityLogRepository.log("UPDATE", "students", id,
            "Updated student: " + request.getName(), adminId);

        return studentRepository.findById(id).orElseThrow();
    }

    public void deleteStudent(int id, Integer adminId) {
        Student student = getStudentById(id);
        int deleted = studentRepository.delete(id);

        if (deleted == 0) {
            throw new RuntimeException("Failed to delete student");
        }

        activityLogRepository.log("DELETE", "students", id,
            "Deleted student: " + student.getName(), adminId);
    }

    private Student mapRequestToStudent(StudentRequest req) {
        Student s = new Student();
        s.setName(req.getName());
        s.setEmail(req.getEmail());
        s.setCourseId(req.getCourseId());
        s.setYear(req.getYear());
        s.setMarks(req.getMarks());
        s.setPhone(req.getPhone());
        s.setStatus(req.getStatus() != null ? req.getStatus() : "ACTIVE");
        return s;
    }
}
