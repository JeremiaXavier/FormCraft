package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "form_fields")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormField {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "form_id", nullable = false)
    private Form form;

    @Column(nullable = false, length = 500)
    private String label;

    @Column(name = "field_type", nullable = false, length = 30)
    @Enumerated(EnumType.STRING)
    private FieldType fieldType;

    /** Comma-separated options for SELECT / RADIO / CHECKBOX field types */
    @Column(name = "options_json", columnDefinition = "TEXT")
    private String optionsJson;

    @Column(name = "is_required", nullable = false)
    private boolean required = false;

    @Column(name = "order_index", nullable = false)
    private int orderIndex = 0;

    public enum FieldType {
        TEXT, TEXTAREA, NUMBER, EMAIL, DATE, SELECT, RADIO, CHECKBOX
    }
}
