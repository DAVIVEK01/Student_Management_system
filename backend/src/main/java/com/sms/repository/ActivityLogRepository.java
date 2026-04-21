package com.sms.repository;

import com.sms.model.ActivityLog;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;

/**
 * Activity Log Repository - tracks all admin actions
 */
@Repository
public class ActivityLogRepository {

    private final JdbcTemplate jdbcTemplate;

    public ActivityLogRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<ActivityLog> logRowMapper = (rs, rowNum) -> {
        ActivityLog log = new ActivityLog();
        log.setId(rs.getInt("id"));
        log.setActionType(rs.getString("action_type"));
        log.setEntityType(rs.getString("entity_type"));
        log.setEntityId(rs.getInt("entity_id"));
        log.setDescription(rs.getString("description"));
        log.setPerformedBy(rs.getInt("performed_by"));
        try { log.setPerformedByName(rs.getString("performed_by_name")); } catch (Exception ignored) {}
        Timestamp created = rs.getTimestamp("created_at");
        if (created != null) log.setCreatedAt(created.toLocalDateTime());
        return log;
    };

    public void log(String actionType, String entityType, Integer entityId,
                    String description, Integer performedBy) {
        jdbcTemplate.update(
            "INSERT INTO activity_log (action_type, entity_type, entity_id, description, performed_by) " +
            "VALUES (?, ?, ?, ?, ?)",
            actionType, entityType, entityId, description, performedBy
        );
    }

    public List<ActivityLog> findRecent(int limit) {
        String sql = "SELECT al.*, au.full_name as performed_by_name " +
                     "FROM activity_log al LEFT JOIN admin_users au ON al.performed_by = au.id " +
                     "ORDER BY al.created_at DESC LIMIT ?";
        return jdbcTemplate.query(sql, logRowMapper, limit);
    }
}
