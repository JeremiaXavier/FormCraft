package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * The FormResponse class represents one person's completed form.
 * It's like a single "filled-out questionnaire".
 */
@Entity
@Table(name = "form_responses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormResponse {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Which form was filled out?
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "form_id", nullable = false)
    private Form form;

    // The email of the person who filled out the form (if they provided it).
    @Column(name = "respondent_email", length = 100)
    private String respondentEmail;

    // When the form was submitted.
    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    // A list of all the answers that were part of this specific submission.
    @OneToMany(mappedBy = "response", cascade = CascadeType.ALL, orphanRemoval = true,
               fetch = FetchType.LAZY)
    @Builder.Default
    private List<FormResponseAnswer> answers = new ArrayList<>();

    // This runs right before saving to record exactly when it was submitted.
    @PrePersist
    void prePersist() {
        submittedAt = LocalDateTime.now();
    }
}
