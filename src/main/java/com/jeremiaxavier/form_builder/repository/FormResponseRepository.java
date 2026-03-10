package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.FormResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FormResponseRepository extends JpaRepository<FormResponse, Long> {
    List<FormResponse> findByFormIdOrderBySubmittedAtDesc(Long formId);
}
