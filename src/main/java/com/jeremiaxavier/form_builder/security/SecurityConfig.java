package com.jeremiaxavier.form_builder.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * SecurityConfig is like the "Security Vault" of our application.
 * It defines who is allowed to enter (login), which pages are public,
 * and how we protect sensitive data.
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    /**
     * This method sets up the actual rules for our security.
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // We disable CSRF for this simple app to make it easier to work with.
            .csrf(AbstractHttpConfigurer::disable)
            // Enable CORS so our frontend can talk to our backend.
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            // We use "Stateless" sessions, meaning the server doesn't remember you by itself;
            // instead, you must present your "digital key" (JWT token) with every request.
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // These pages and APIs are open to EVERYONE:
                .requestMatchers("/api/auth/**").permitAll() // Sign up and Login.
                .requestMatchers(HttpMethod.GET,  "/api/public/**").permitAll() // View a form.
                .requestMatchers(HttpMethod.POST, "/api/public/**").permitAll() // Submit a form.
                // The website itself (HTML, CSS, JS) must also be public.
                .requestMatchers("/", "/index.html", "/style.css",
                                 "/app.js", "/pages/**", "/*.ico").permitAll()
                // ANY other request (like creating a form) requires you to be logged in.
                .anyRequest().authenticated()
            )
            // Before processing any request, we check if the user has a valid "digital key".
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * This bean tells Spring how to securely scramble (hash) passwords.
     * We NEVER store passwords in plain text!
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * The AuthenticationManager is the main engine that handles logging in.
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    /**
     * CORS rules: This tells the backend which websites are allowed to talk to it.
     * For development, we are allowing everything (*).
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
