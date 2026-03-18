package com.jeremiaxavier.form_builder.service;

import com.jeremiaxavier.form_builder.dto.ResponseDto.*;
import com.jeremiaxavier.form_builder.model.*;
import com.jeremiaxavier.form_builder.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * The ResponseService handles everything to do with "Submissions".
 * When a person fills out a form and clicks "Submit", this service
 * takes their answers and stores them safely in the database.
 */
@Service
@RequiredArgsConstructor
public class ResponseService {

    private final FormRepository formRepository;
    private final FormFieldRepository fieldRepository;
    private final FormResponseRepository responseRepository;
    private final UserRepository userRepository;

    /**
     * This method saves a new submission (response) to a form.
     */
    @Transactional
    public void submitResponse(String publicId, SubmitResponseRequest req) {
        // 1. Find the form using the publicId.
        Form form = formRepository.findByPublicId(publicId)
                .orElseThrow(() -> new NoSuchElementException("Form not found"));
        
        // 2. Check if the form is still open for responses.
        if (!form.isActive())
            throw new IllegalStateException("This form is not accepting responses");

        // 3. Create a new "Response" record (like a folder for this person's answers).
        FormResponse response = FormResponse.builder()
                .form(form)
                .respondentEmail(req.getRespondentEmail())
                .build();
        responseRepository.save(response);

        // 4. Save each individual answer that this person provided.
        if (req.getAnswers() != null) {
            // We loop through each answer in the request.
            for (Map.Entry<Long, String> entry : req.getAnswers().entrySet()) {
                fieldRepository.findById(entry.getKey()).ifPresent(field -> {
                    FormResponseAnswer answer = FormResponseAnswer.builder()
                            .response(response)
                            .field(field)
                            .answerValue(entry.getValue())
                            .build();
                    // Link the answer to the response folder we created.
                    response.getAnswers().add(answer);
                });
            }
        }
    }

    /**
     * This method retrieves all the answers people have submitted for a form.
     * Only the form owner can see these responses.
     */
    public List<FormResponseDetail> getResponses(Long formId, String username) {
        // 1. Find the logged-in user.
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        
        // 2. Find the form and make sure it belongs to this user.
        Form form = formRepository.findByIdAndUserId(formId, user.getId())
                .orElseThrow(() -> new NoSuchElementException("Form not found"));

        // 3. Get all the responses from the database, newest first.
        return responseRepository.findByFormIdOrderBySubmittedAtDesc(form.getId())
                .stream().map(this::toDetail).toList();
    }

    /**
     * A helper to convert a database Response into a DTO for the frontend.
     */
    private FormResponseDetail toDetail(FormResponse r) {
        FormResponseDetail d = new FormResponseDetail();
        d.setId(r.getId());
        d.setRespondentEmail(r.getRespondentEmail());
        d.setSubmittedAt(r.getSubmittedAt());
        // Map each individual answer recorded in this response.
        d.setAnswers(r.getAnswers().stream().map(a -> {
            AnswerDetail ad = new AnswerDetail();
            ad.setFieldId(a.getField().getId());
            ad.setFieldLabel(a.getField().getLabel());
            ad.setAnswerValue(a.getAnswerValue());
            return ad;
        }).toList());
        return d;
    }
}
