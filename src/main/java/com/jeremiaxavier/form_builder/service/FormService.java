package com.jeremiaxavier.form_builder.service;

import com.jeremiaxavier.form_builder.dto.FormDto.*;
import com.jeremiaxavier.form_builder.model.*;
import com.jeremiaxavier.form_builder.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
public class FormService {

    private final FormRepository formRepository;
    private final FormFieldRepository fieldRepository;
    private final UserRepository userRepository;

    // ── List ─────────────────────────────────────────────────────────────────

    public List<FormSummary> getUserForms(String username) {
        User user = getUser(username);
        return formRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toSummary).toList();
    }

    // ── Detail ───────────────────────────────────────────────────────────────

    public FormDetail getFormDetail(Long id, String username) {
        Form form = getOwnedForm(id, username);
        return toDetail(form);
    }

    public FormDetail getPublicForm(String publicId) {
        Form form = formRepository.findByPublicId(publicId)
                .orElseThrow(() -> new NoSuchElementException("Form not found"));
        if (!form.isActive())
            throw new IllegalStateException("This form is not accepting responses");
        return toDetail(form);
    }

    // ── Create ───────────────────────────────────────────────────────────────

    @Transactional
    public FormDetail createForm(CreateFormRequest req, String username) {
        User user = getUser(username);
        Form form = Form.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .publicId(UUID.randomUUID().toString())
                .active(true)
                .user(user)
                .build();
        formRepository.save(form);
        saveFields(form, req.getFields());
        return toDetail(formRepository.findById(form.getId()).orElseThrow());
    }

    // ── Update ───────────────────────────────────────────────────────────────

    @Transactional
    public FormDetail updateForm(Long id, UpdateFormRequest req, String username) {
        Form form = getOwnedForm(id, username);
        form.setTitle(req.getTitle());
        form.setDescription(req.getDescription());
        form.setActive(req.isActive());

        // Replace all fields
        fieldRepository.deleteByFormId(form.getId());
        if (req.getFields() != null) {
            saveFields(form, req.getFields());
        }

        return toDetail(formRepository.findById(form.getId()).orElseThrow());
    }

    // ── Delete ───────────────────────────────────────────────────────────────

    @Transactional
    public void deleteForm(Long id, String username) {
        Form form = getOwnedForm(id, username);
        formRepository.delete(form);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void saveFields(Form form, List<FormFieldRequest> fieldRequests) {
        if (fieldRequests == null) return;
        IntStream.range(0, fieldRequests.size()).forEach(i -> {
            FormFieldRequest fr = fieldRequests.get(i);
            FormField field = FormField.builder()
                    .form(form)
                    .label(fr.getLabel())
                    .fieldType(fr.getFieldType())
                    .optionsJson(fr.getOptionsJson())
                    .required(fr.isRequired())
                    .orderIndex(i)
                    .build();
            fieldRepository.save(field);
        });
    }

    private Form getOwnedForm(Long id, String username) {
        User user = getUser(username);
        Form form = formRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Form not found"));
        if (!form.getUser().getId().equals(user.getId()))
            throw new AccessDeniedException("You do not own this form");
        return form;
    }

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + username));
    }

    // ── Mappers ──────────────────────────────────────────────────────────────

    private FormSummary toSummary(Form form) {
        FormSummary s = new FormSummary();
        s.setId(form.getId());
        s.setTitle(form.getTitle());
        s.setDescription(form.getDescription());
        s.setPublicId(form.getPublicId());
        s.setActive(form.isActive());
        s.setCreatedAt(form.getCreatedAt());
        s.setUpdatedAt(form.getUpdatedAt());
        s.setFieldCount(fieldRepository.findByFormIdOrderByOrderIndexAsc(form.getId()).size());
        return s;
    }

    private FormDetail toDetail(Form form) {
        FormDetail d = new FormDetail();
        d.setId(form.getId());
        d.setTitle(form.getTitle());
        d.setDescription(form.getDescription());
        d.setPublicId(form.getPublicId());
        d.setActive(form.isActive());
        d.setCreatedAt(form.getCreatedAt());
        d.setUpdatedAt(form.getUpdatedAt());
        d.setFields(fieldRepository.findByFormIdOrderByOrderIndexAsc(form.getId())
                .stream().map(this::toFieldResponse).toList());
        return d;
    }

    private FormFieldResponse toFieldResponse(FormField f) {
        FormFieldResponse fr = new FormFieldResponse();
        fr.setId(f.getId());
        fr.setLabel(f.getLabel());
        fr.setFieldType(f.getFieldType());
        fr.setOptionsJson(f.getOptionsJson());
        fr.setRequired(f.isRequired());
        fr.setOrderIndex(f.getOrderIndex());
        return fr;
    }
}
