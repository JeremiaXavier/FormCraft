package com.jeremiaxavier.form_builder.dto;

import jakarta.validation.constraints.Email;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class ResponseDto {

    @Data
    public static class SubmitResponseRequest {
        @Email
        private String respondentEmail;

        /** Map of fieldId → answer value */
        private Map<Long, String> answers;
    }

    @Data
    public static class AnswerDetail {
        private Long fieldId;
        private String fieldLabel;
        private String answerValue;
    }

    @Data
    public static class FormResponseDetail {
        private Long id;
        private String respondentEmail;
        private LocalDateTime submittedAt;
        private List<AnswerDetail> answers;
    }
}
