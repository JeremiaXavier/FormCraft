package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.FormResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * The FormResponseRepository manages all the filled-out forms (submissions).
 */
public interface FormResponseRepository extends JpaRepository<FormResponse, Long> {
    
    // Get all submissions for a specific form, showing the newest ones first.
    List<FormResponse> findByFormIdOrderBySubmittedAtDesc(Long formId);
}
