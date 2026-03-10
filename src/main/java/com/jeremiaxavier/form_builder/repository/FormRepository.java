package com.jeremiaxavier.form_builder.repository;

import com.jeremiaxavier.form_builder.model.Form;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FormRepository extends JpaRepository<Form, Long> {
    List<Form> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Form> findByPublicId(String publicId);
    Optional<Form> findByIdAndUserId(Long id, Long userId);
}
