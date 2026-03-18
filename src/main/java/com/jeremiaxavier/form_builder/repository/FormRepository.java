package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.Form;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

/**
 * The FormRepository is the "Secretary" for all your Forms.
 * It manages the storage and retrieval of form structures.
 */
public interface FormRepository extends JpaRepository<Form, Long> {
    
    // Get all forms created by a specific user, newest first.
    List<Form> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Find a form using its special public ID (for the link people visit).
    Optional<Form> findByPublicId(String publicId);
    
    // Find a specific form ONLY if it belongs to a specific user (for security).
    Optional<Form> findByIdAndUserId(Long id, Long userId);
}
