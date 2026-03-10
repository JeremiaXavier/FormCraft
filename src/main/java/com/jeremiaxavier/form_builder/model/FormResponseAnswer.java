package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "form_response_answers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormResponseAnswer {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "response_id", nullable = false)
    private FormResponse response;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "field_id", nullable = false)
    private FormField field;

    @Column(name = "answer_value", columnDefinition = "TEXT")
    private String answerValue;
}
