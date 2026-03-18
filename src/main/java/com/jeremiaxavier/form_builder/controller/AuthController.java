package com.jeremiaxavier.form_builder.controller;

import com.jeremiaxavier.form_builder.dto.AuthDto.*;
import com.jeremiaxavier.form_builder.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * The AuthController handles all requests related to user security,
 * such as signing up for a new account or logging into an existing one.
 * In a web app, a "Controller" is like a waiter that takes your order (request)
 * and brings it to the kitchen (service) to be prepared.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    // The AuthService is our "kitchen" that does the actual work of registration/login.
    private final AuthService authService;

    /**
     * This method is called when someone wants to register (sign up).
     * It takes the user's details (username, password) and saves them.
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        // We ask the authService to do the registration and return the result.
        return ResponseEntity.ok(authService.register(req));
    }

    /**
     * This method is called when someone wants to log in.
     * It checks if the username and password are correct.
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        // We ask the authService to check the login details and return a response.
        return ResponseEntity.ok(authService.login(req));
    }
}
