package com.jeremiaxavier.form_builder.dto;

import com.jeremiaxavier.form_builder.model.FormField.FieldType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

/**
 * FormDto contains all the data templates for creating, updating, and viewing forms.
 */
public class FormDto {

    /**
     * Template for a single question in a form.
     */
    @Data
    public static class FormFieldRequest {
        @NotBlank @Size(max = 500)
        private String label;

        @NotNull
        private FieldType fieldType;

        /** Options like "Red,Blue,Green" if it's a dropdown or choice list. */
        private String optionsJson;

        private boolean required;
        private int orderIndex;
    }

    /**
     * Template for creating a brand new form.
     */
    @Data
    public static class CreateFormRequest {
        @NotBlank @Size(max = 200)
        private String title;

        @Size(max = 2000)
        private String description;

        @Valid
        private List<FormFieldRequest> fields;
    }

    /**
     * Template for updating an existing form.
     */
    @Data
    public static class UpdateFormRequest {
        @NotBlank @Size(max = 200)
        private String title;

        @Size(max = 2000)
        private String description;

        private boolean active;

        @Valid
        private List<FormFieldRequest> fields;
    }

    // ── Response DTOs (Data sent FROM the server TO the user) ────────────────

    /**
     * How a question looks when sent to the frontend.
     */
    @Data
    public static class FormFieldResponse {
        private Long id;
        private String label;
        private FieldType fieldType;
        private String optionsJson;
        private boolean required;
        private int orderIndex;
    }

    /**
     * A "preview" of a form for the dashboard list.
     */
    @Data
    public static class FormSummary {
        private Long id;
        private String title;
        private String description;
        private String publicId;
        private boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private int fieldCount;
    }

    /**
     * All the details of a form, including all its questions.
     */
    @Data
    public static class FormDetail {
        private Long id;
        private String title;
        private String description;
        private String publicId;
        private boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private List<FormFieldResponse> fields;
    }
}
