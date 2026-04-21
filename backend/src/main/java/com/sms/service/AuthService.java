package com.sms.service;

import com.sms.dto.DTOs.*;
import com.sms.model.AdminUser;
import com.sms.repository.ActivityLogRepository;
import com.sms.repository.AdminUserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Authentication Service
 */
@Service
public class AuthService {

    private final AdminUserRepository adminUserRepository;
    private final ActivityLogRepository activityLogRepository;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder;

    public AuthService(AdminUserRepository adminUserRepository,
                       ActivityLogRepository activityLogRepository,
                       JwtService jwtService,
                       BCryptPasswordEncoder passwordEncoder) {
        this.adminUserRepository = adminUserRepository;
        this.activityLogRepository = activityLogRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse login(LoginRequest request) {
        AdminUser user = adminUserRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("Invalid username or password"));
        System.out.println(passwordEncoder.encode("admin123"));
        // Verify password using BCrypt
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid username or password");
        }

        // Update last login timestamp
        adminUserRepository.updateLastLogin(user.getId());

        // Log the activity
        activityLogRepository.log("LOGIN", "admin_users", user.getId(),
            "Admin logged in: " + user.getUsername(), user.getId());

        // Generate JWT token
        String token = jwtService.generateToken(user.getUsername(), user.getRole());


        return new LoginResponse(token, user.getUsername(), user.getFullName(), user.getRole());
        
    }
}
