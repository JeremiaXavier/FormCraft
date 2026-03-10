package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.FormField;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FormFieldRepository extends JpaRepository<FormField, Long> {
    List<FormField> findByFormIdOrderByOrderIndexAsc(Long formId);
    void deleteByFormId(Long formId);
}
