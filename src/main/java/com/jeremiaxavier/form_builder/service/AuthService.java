package com.jeremiaxavier.form_builder.service;

import com.jeremiaxavier.form_builder.dto.AuthDto.*;
import com.jeremiaxavier.form_builder.model.User;
import com.jeremiaxavier.form_builder.repository.UserRepository;
import com.jeremiaxavier.form_builder.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * The AuthService is responsible for creating new users and 
 * checking their credentials (username and password) when they log in.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    /**
     * This method creates a new user account.
     */
    public AuthResponse register(RegisterRequest req) {
        // 1. Check if the username is already taken.
        if (userRepository.existsByUsername(req.getUsername()))
            throw new IllegalArgumentException("Username already taken");
        
        // 2. Check if the email is already registered.
        if (userRepository.existsByEmail(req.getEmail()))
            throw new IllegalArgumentException("Email already registered");

        // 3. Create a new User object.
        User user = User.builder()
                .username(req.getUsername())
                .email(req.getEmail())
                // We DON'T save the actual password. We "encode" (encrypt) it first.
                .password(passwordEncoder.encode(req.getPassword()))
                .build();
        userRepository.save(user);

        // 4. Generate a JWT token (a "digital key") so they are logged in immediately.
        String token = jwtUtil.generateToken(user.getUsername());
        return new AuthResponse(token, user.getUsername(), user.getEmail());
    }

    /**
     * This method checks if someone's username/email and password are correct.
     */
    public AuthResponse login(LoginRequest req) {
        // 1. Try to find the user by their username OR their email.
        User user = userRepository.findByUsername(req.getUsernameOrEmail())
                .or(() -> userRepository.findByEmail(req.getUsernameOrEmail()))
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        // 2. Check if the password they typed matches the encoded password in our database.
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword()))
            throw new BadCredentialsException("Invalid credentials");

        // 3. If correct, generate a new "digital key" (JWT token) for them.
        String token = jwtUtil.generateToken(user.getUsername());
        return new AuthResponse(token, user.getUsername(), user.getEmail());
    }
}
