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

@Service
@RequiredArgsConstructor
public class ResponseService {

    private final FormRepository formRepository;
    private final FormFieldRepository fieldRepository;
    private final FormResponseRepository responseRepository;
    private final UserRepository userRepository;

    @Transactional
    public void submitResponse(String publicId, SubmitResponseRequest req) {
        Form form = formRepository.findByPublicId(publicId)
                .orElseThrow(() -> new NoSuchElementException("Form not found"));
        if (!form.isActive())
            throw new IllegalStateException("This form is not accepting responses");

        FormResponse response = FormResponse.builder()
                .form(form)
                .respondentEmail(req.getRespondentEmail())
                .build();
        responseRepository.save(response);

        if (req.getAnswers() != null) {
            for (Map.Entry<Long, String> entry : req.getAnswers().entrySet()) {
                fieldRepository.findById(entry.getKey()).ifPresent(field -> {
                    FormResponseAnswer answer = FormResponseAnswer.builder()
                            .response(response)
                            .field(field)
                            .answerValue(entry.getValue())
                            .build();
                    response.getAnswers().add(answer);
                });
            }
        }
    }

    public List<FormResponseDetail> getResponses(Long formId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        Form form = formRepository.findByIdAndUserId(formId, user.getId())
                .orElseThrow(() -> new NoSuchElementException("Form not found"));

        return responseRepository.findByFormIdOrderBySubmittedAtDesc(form.getId())
                .stream().map(this::toDetail).toList();
    }

    private FormResponseDetail toDetail(FormResponse r) {
        FormResponseDetail d = new FormResponseDetail();
        d.setId(r.getId());
        d.setRespondentEmail(r.getRespondentEmail());
        d.setSubmittedAt(r.getSubmittedAt());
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
