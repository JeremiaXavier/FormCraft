package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.FormField;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * The FormFieldRepository is like a specialized drawer for Form Questions (Fields).
 * It automatically provides methods to Save, Find, and Delete questions from the database.
 */
public interface FormFieldRepository extends JpaRepository<FormField, Long> {
    
    // Find all questions belonging to a specific form, in the correct order.
    List<FormField> findByFormIdOrderByOrderIndexAsc(Long formId);
    
    // Delete all questions for a specific form (used when deleting a form).
    void deleteByFormId(Long formId);
}
