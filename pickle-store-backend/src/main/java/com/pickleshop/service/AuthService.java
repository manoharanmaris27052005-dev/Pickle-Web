package com.pickleshop.service;

import com.pickleshop.entity.User;
import com.pickleshop.exception.ResourceNotFoundException;
import com.pickleshop.repository.UserRepository;
import com.pickleshop.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;

    // ===== REGISTER =====
    @Transactional
    public Map<String, Object> register(String name, String email,
                                        String password, String phone, String address) {
        // Check email already exists
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered: " + email);
        }

        // Build and save user
        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .phone(phone)
                .address(address)
                .role(User.Role.USER)
                .active(true)
                .build();

        User saved = userRepository.save(user);
        log.info("New user registered: {}", email);

        // Generate JWT token immediately
        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", saved.getId());
        claims.put("role", saved.getRole().name());
        String token = jwtUtils.generateTokenWithClaims(userDetails, claims);

        return buildAuthResponse(token, saved, "Registration successful! Welcome to Homemade Pickle Store!");
    }

    // ===== LOGIN =====
    public Map<String, Object> login(String email, String password) {
        try {
            // Spring Security validates credentials
            authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, password));
        } catch (BadCredentialsException e) {
            throw new IllegalArgumentException("Invalid email or password");
        } catch (DisabledException e) {
            throw new IllegalArgumentException("Account is disabled. Contact support.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("role", user.getRole().name());
        String token = jwtUtils.generateTokenWithClaims(userDetails, claims);

        log.info("User logged in: {}", email);
        return buildAuthResponse(token, user, "Login successful!");
    }

    // ===== GET CURRENT USER =====
    public Map<String, Object> getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("address", user.getAddress());
        response.put("role", user.getRole().name());
        return response;
    }

    // ===== UPDATE PROFILE =====
    @Transactional
    public Map<String, Object> updateProfile(String email, String name,
                                              String phone, String address) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (name != null && !name.isBlank()) user.setName(name);
        if (phone != null && !phone.isBlank()) user.setPhone(phone);
        if (address != null && !address.isBlank()) user.setAddress(address);

        userRepository.save(user);
        return getCurrentUser(email);
    }

    // ===== HELPER =====
    private Map<String, Object> buildAuthResponse(String token, User user, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("tokenType", "Bearer");
        response.put("userId", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());
        response.put("message", message);
        return response;
    }
}
