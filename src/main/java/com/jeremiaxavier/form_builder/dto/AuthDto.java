package com.jeremiaxavier.form_builder.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * AuthDto contains the "templates" for data sent/received during login and registration.
 * Using separate DTOs (Data Transfer Objects) keeps our database models safe.
 */
public class AuthDto {

    /**
     * What the user sends when they want to sign up.
     */
    @Data
    public static class RegisterRequest {
        @NotBlank @Size(min = 3, max = 50)
        private String username;

        @NotBlank @Email @Size(max = 100)
        private String email;

        @NotBlank @Size(min = 6, max = 100)
        private String password;
    }

    /**
     * What the user sends when they want to log in.
     */
    @Data
    public static class LoginRequest {
        @NotBlank
        private String usernameOrEmail;

        @NotBlank
        private String password;
    }

    /**
     * What the backend sends back after a successful login.
     * It includes the JWT "VIP pass" (token).
     */
    @Data
    @lombok.AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private String username;
        private String email;
    }
}
