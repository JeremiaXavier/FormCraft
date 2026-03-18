package com.jeremiaxavier.form_builder.dto;

import jakarta.validation.constraints.Email;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * ResponseDto contains the templates for form submissions (answers).
 */
public class ResponseDto {

    /**
     * Template for when a person submits a form.
     */
    @Data
    public static class SubmitResponseRequest {
        @Email
        private String respondentEmail;

        /** 
         * A map where the Key is the Question ID and the Value is the Answer.
         * Example: { 5: "Jeremia", 6: "jeremia@example.com" }
         */
        private Map<Long, String> answers;
    }

    /**
     * Details for a single answer.
     */
    @Data
    public static class AnswerDetail {
        private Long fieldId;
        private String fieldLabel;
        private String answerValue;
    }

    /**
     * Details for a complete form submission, including all its answers.
     */
    @Data
    public static class FormResponseDetail {
        private Long id;
        private String respondentEmail;
        private LocalDateTime submittedAt;
        private List<AnswerDetail> answers;
    }
}
