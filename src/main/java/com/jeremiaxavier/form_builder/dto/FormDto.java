package com.jeremiaxavier.form_builder.dto;

import com.jeremiaxavier.form_builder.model.FormField.FieldType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class FormDto {

    @Data
    public static class FormFieldRequest {
        @NotBlank @Size(max = 500)
        private String label;

        @NotNull
        private FieldType fieldType;

        /** Comma-separated options for SELECT / RADIO / CHECKBOX */
        private String optionsJson;

        private boolean required;
        private int orderIndex;
    }

    @Data
    public static class CreateFormRequest {
        @NotBlank @Size(max = 200)
        private String title;

        @Size(max = 2000)
        private String description;

        @Valid
        private List<FormFieldRequest> fields;
    }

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

    // ── Response DTOs ────────────────────────────────────────────────────────

    @Data
    public static class FormFieldResponse {
        private Long id;
        private String label;
        private FieldType fieldType;
        private String optionsJson;
        private boolean required;
        private int orderIndex;
    }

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
