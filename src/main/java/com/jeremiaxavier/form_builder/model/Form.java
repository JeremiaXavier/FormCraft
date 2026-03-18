package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * The Form class is like a "Digital Paper Form" that a user creates.
 * Each form has a title, description, and list of questions (fields).
 */
@Entity
@Table(name = "forms")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Form {

    // The unique ID for the database.
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The name of the form (e.g., "Customer Feedback").
    @Column(nullable = false, length = 200)
    private String title;

    // A longer explanation of what the form is for.
    @Column(columnDefinition = "TEXT")
    private String description;

    // A random, secret code used in the web link so people can find it.
    @Column(name = "public_id", nullable = false, unique = true, length = 36)
    private String publicId;

    // If "active" is false, people can no longer fill out the form.
    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    // The user who created this form.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // A list of questions (fields) inside this form.
    @OneToMany(mappedBy = "form", cascade = CascadeType.ALL, orphanRemoval = true,
               fetch = FetchType.LAZY)
    @OrderBy("orderIndex ASC") // Keep the questions in the right order.
    @Builder.Default
    private List<FormField> fields = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        createdAt = updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
