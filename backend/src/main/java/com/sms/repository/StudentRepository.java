package com.sms.repository;

import com.sms.model.Student;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Student Repository - Uses Spring JDBC (JdbcTemplate wraps JDBC Connection)
 * All database operations use explicit PreparedStatements via JDBC
 */
@Repository
public class StudentRepository {

    private final JdbcTemplate jdbcTemplate;

    public StudentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // ─── RowMapper ────────────────────────────────────────────
    private final RowMapper<Student> studentRowMapper = (rs, rowNum) -> {
        Student s = new Student();
        s.setId(rs.getInt("id"));
        s.setName(rs.getString("name"));
        s.setEmail(rs.getString("email"));
        s.setCourseId(rs.getInt("course_id"));
        // courseName may be present in joined queries
        try { s.setCourseName(rs.getString("course_name")); } catch (SQLException ignored) {}
        s.setYear(rs.getInt("year"));
        s.setMarks(rs.getDouble("marks"));
        s.setPhone(rs.getString("phone"));
        s.setStatus(rs.getString("status"));
        Timestamp created = rs.getTimestamp("created_at");
        if (created != null) s.setCreatedAt(created.toLocalDateTime());
        Timestamp updated = rs.getTimestamp("updated_at");
        if (updated != null) s.setUpdatedAt(updated.toLocalDateTime());
        return s;
    };

    // ─── FIND ALL with pagination & search ────────────────────
    public List<Student> findAll(String search, String course, Integer year,
                                  Double minMarks, Double maxMarks,
                                  int page, int size) {
        StringBuilder sql = new StringBuilder(
            "SELECT s.*, c.name AS course_name " +
            "FROM students s JOIN courses c ON s.course_id = c.id WHERE 1=1"
        );
        List<Object> params = new ArrayList<>();

        if (search != null && !search.isBlank()) {
            sql.append(" AND (s.name LIKE ? OR s.email LIKE ?)");
            params.add("%" + search + "%");
            params.add("%" + search + "%");
        }
        if (course != null && !course.isBlank()) {
            sql.append(" AND c.name LIKE ?");
            params.add("%" + course + "%");
        }
        if (year != null) {
            sql.append(" AND s.year = ?");
            params.add(year);
        }
        if (minMarks != null) {
            sql.append(" AND s.marks >= ?");
            params.add(minMarks);
        }
        if (maxMarks != null) {
            sql.append(" AND s.marks <= ?");
            params.add(maxMarks);
        }
        sql.append(" ORDER BY s.created_at DESC LIMIT ? OFFSET ?");
        params.add(size);
        params.add(page * size);

        return jdbcTemplate.query(sql.toString(), studentRowMapper, params.toArray());
    }

    // ─── COUNT for pagination ─────────────────────────────────
    public long count(String search, String course, Integer year,
                       Double minMarks, Double maxMarks) {
        StringBuilder sql = new StringBuilder(
            "SELECT COUNT(*) FROM students s JOIN courses c ON s.course_id = c.id WHERE 1=1"
        );
        List<Object> params = new ArrayList<>();

        if (search != null && !search.isBlank()) {
            sql.append(" AND (s.name LIKE ? OR s.email LIKE ?)");
            params.add("%" + search + "%");
            params.add("%" + search + "%");
        }
        if (course != null && !course.isBlank()) {
            sql.append(" AND c.name LIKE ?");
            params.add("%" + course + "%");
        }
        if (year != null) {
            sql.append(" AND s.year = ?");
            params.add(year);
        }
        if (minMarks != null) {
            sql.append(" AND s.marks >= ?");
            params.add(minMarks);
        }
        if (maxMarks != null) {
            sql.append(" AND s.marks <= ?");
            params.add(maxMarks);
        }

        Long result = jdbcTemplate.queryForObject(sql.toString(), Long.class, params.toArray());
        return result != null ? result : 0L;
    }

    // ─── FIND BY ID ───────────────────────────────────────────
    public Optional<Student> findById(int id) {
        String sql = "SELECT s.*, c.name AS course_name " +
                     "FROM students s JOIN courses c ON s.course_id = c.id WHERE s.id = ?";
        List<Student> results = jdbcTemplate.query(sql, studentRowMapper, id);
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
    }

    // ─── INSERT ───────────────────────────────────────────────
    public Student insert(Student student) {
        String sql = "INSERT INTO students (name, email, course_id, year, marks, phone, status) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        // Using PreparedStatementCreator for explicit JDBC PreparedStatement
        jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, student.getName());
            ps.setString(2, student.getEmail());
            ps.setInt(3, student.getCourseId());
            ps.setInt(4, student.getYear());
            ps.setDouble(5, student.getMarks());
            ps.setString(6, student.getPhone());
            ps.setString(7, student.getStatus() != null ? student.getStatus() : "ACTIVE");
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        if (key != null) {
            student.setId(key.intValue());
        }
        return student;
    }

    // ─── UPDATE ───────────────────────────────────────────────
    public int update(int id, Student student) {
        String sql = "UPDATE students SET name=?, email=?, course_id=?, year=?, marks=?, phone=?, status=? WHERE id=?";
        return jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql);
            ps.setString(1, student.getName());
            ps.setString(2, student.getEmail());
            ps.setInt(3, student.getCourseId());
            ps.setInt(4, student.getYear());
            ps.setDouble(5, student.getMarks());
            ps.setString(6, student.getPhone());
            ps.setString(7, student.getStatus());
            ps.setInt(8, id);
            return ps;
        });
    }

    // ─── DELETE ───────────────────────────────────────────────
    public int delete(int id) {
        return jdbcTemplate.update("DELETE FROM students WHERE id = ?", id);
    }

    // ─── STATS QUERIES ────────────────────────────────────────
    public long totalCount() {
        Long result = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM students", Long.class);
        return result != null ? result : 0L;
    }

    public double averageMarks() {
        Double result = jdbcTemplate.queryForObject("SELECT AVG(marks) FROM students", Double.class);
        return result != null ? result : 0.0;
    }

    public long activeCount() {
        Long result = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM students WHERE status = 'ACTIVE'", Long.class);
        return result != null ? result : 0L;
    }

    public List<Student> findTopPerformers(int limit) {
        String sql = "SELECT s.*, c.name AS course_name FROM students s " +
                     "JOIN courses c ON s.course_id = c.id " +
                     "ORDER BY s.marks DESC LIMIT ?";
        return jdbcTemplate.query(sql, studentRowMapper, limit);
    }

    public boolean existsByEmail(String email) {
        Long count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM students WHERE email = ?", Long.class, email);
        return count != null && count > 0;
    }

    public boolean existsByEmailAndNotId(String email, int id) {
        Long count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM students WHERE email = ? AND id != ?", Long.class, email, id);
        return count != null && count > 0;
    }
}
