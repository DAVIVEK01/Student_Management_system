package com.sms.repository;

import com.sms.model.Course;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.Map;

/**
 * Course Repository - JDBC-based data access
 */
@Repository
public class CourseRepository {

    private final JdbcTemplate jdbcTemplate;

    public CourseRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Course> courseRowMapper = (rs, rowNum) -> {
        Course c = new Course();
        c.setId(rs.getInt("id"));
        c.setName(rs.getString("name"));
        c.setDepartment(rs.getString("department"));
        c.setDurationYears(rs.getInt("duration_years"));
        Timestamp created = rs.getTimestamp("created_at");
        if (created != null) c.setCreatedAt(created.toLocalDateTime());
        return c;
    };

    public List<Course> findAll() {
        return jdbcTemplate.query(
            "SELECT * FROM courses ORDER BY name", courseRowMapper);
    }

    /**
     * Get course distribution (count of students per course)
     */
    public List<Map<String, Object>> getCourseDistribution() {
        return jdbcTemplate.queryForList(
            "SELECT c.name as course_name, COUNT(s.id) as student_count, " +
            "AVG(s.marks) as avg_marks " +
            "FROM courses c LEFT JOIN students s ON c.id = s.course_id " +
            "GROUP BY c.id, c.name ORDER BY student_count DESC LIMIT 8"
        );
    }

    public long totalCount() {
        Long result = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM courses", Long.class);
        return result != null ? result : 0L;
    }
}
