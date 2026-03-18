package com.jeremiaxavier.form_builder.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * The User class represents a person who uses our app.
 * In the database, this becomes a table called "users".
 */
@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    // The unique ID for each user (their "row number" in the database).
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The name they use to log in.
    @Column(nullable = false, unique = true, length = 50)
    private String username;

    // Their contact email.
    @Column(nullable = false, unique = true, length = 100)
    private String email;

    // Their password (stored as a secret scrambled code).
    @Column(nullable = false, length = 255)
    private String password;

    // When this user first signed up.
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // A list of all forms that this user has created.
    // One user can have many forms (One-To-Many).
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true,
               fetch = FetchType.LAZY)
    @Builder.Default
    private List<Form> forms = new ArrayList<>();

    // This runs right before a new user is saved, to record the current time.
    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
