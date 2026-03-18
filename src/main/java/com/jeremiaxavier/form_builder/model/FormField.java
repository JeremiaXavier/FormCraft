package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * The FormField class represents a single question on a form.
 * For example: "What is your name?" or "How old are you?"
 */
@Entity
@Table(name = "form_fields")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormField {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Which form does this question belong to?
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "form_id", nullable = false)
    private Form form;

    // The text of the question (e.g., "Full Name").
    @Column(nullable = false, length = 500)
    private String label;

    // What kind of answer is expected? (Text, Number, Date, etc.)
    @Column(name = "field_type", nullable = false, length = 30)
    @Enumerated(EnumType.STRING)
    private FieldType fieldType;

    /** If it's a multiple choice question, we store the choices here. */
    @Column(name = "options_json", columnDefinition = "TEXT")
    private String optionsJson;

    // If true, the user MUST answer this question.
    @Column(name = "is_required", nullable = false)
    private boolean required = false;

    // This number decides which question comes first, second, etc.
    @Column(name = "order_index", nullable = false)
    private int orderIndex = 0;

    // These are the possible types of questions we support.
    public enum FieldType {
        TEXT, TEXTAREA, NUMBER, EMAIL, DATE, SELECT, RADIO, CHECKBOX
    }
}
