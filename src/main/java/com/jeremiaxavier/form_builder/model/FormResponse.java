package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "form_responses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormResponse {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "form_id", nullable = false)
    private Form form;

    @Column(name = "respondent_email", length = 100)
    private String respondentEmail;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    @OneToMany(mappedBy = "response", cascade = CascadeType.ALL, orphanRemoval = true,
               fetch = FetchType.LAZY)
    @Builder.Default
    private List<FormResponseAnswer> answers = new ArrayList<>();

    @PrePersist
    void prePersist() {
        submittedAt = LocalDateTime.now();
    }
}
