package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * The FormResponseAnswer class represents the answer to ONE question.
 * A single FormResponse will contain many of these answers.
 */
@Entity
@Table(name = "form_response_answers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormResponseAnswer {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Which submission does this answer belong to?
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "response_id", nullable = false)
    private FormResponse response;

    // Which question was being answered?
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "field_id", nullable = false)
    private FormField field;

    // The actual text or value the user typed/selected.
    @Column(name = "answer_value", columnDefinition = "TEXT")
    private String answerValue;
}
