package com.example.demo.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtils;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;

    public AuthController(UserRepository userRepository,
                          JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.jwtUtils = jwtUtils;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        // Find the user using the email entered in the Login page
        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        // Check whether user exists and password is correct
        if (user == null ||
            !user.getPassword().equals(request.getPassword())) {

            return ResponseEntity
                    .status(401)
                    .body(Map.of("message", "Invalid Email or Password"));
        }

        // Generate JWT using the user's username
        String token = jwtUtils.generateToken(user.getUsername());

        // Create response
        Map<String, Object> response = new HashMap<>();

        response.put("token", token);
        response.put("user", user);

        return ResponseEntity.ok(response);
    }

    // Request object for login
    public static class LoginRequest {

        private String email;
        private String password;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}