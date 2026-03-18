package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * The UserRepository is the "HR Manager" for the application.
 * It handles finding and checking for users in the database.
 */
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Find a user by their username.
    Optional<User> findByUsername(String username);
    
    // Find a user by their email address.
    Optional<User> findByEmail(String email);
    
    // Check if a username is already taken.
    boolean existsByUsername(String username);
    
    // Check if an email address is already registered.
    boolean existsByEmail(String email);
}
