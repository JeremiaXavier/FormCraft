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

/**
 * The FormService is where the "heavy lifting" happens. 
 * While the Controller handles the requests, the Service does the actual work:
 * talking to the database, checking permissions, and processing data.
 */
@Service
@RequiredArgsConstructor
public class FormService {

    // These "Repositories" are our connections to the database tables.
    private final FormRepository formRepository;
    private final FormFieldRepository fieldRepository;
    private final UserRepository userRepository;

    // ── List ─────────────────────────────────────────────────────────────────

    /**
     * Finds and returns all forms that belong to a specific user.
     */
    public List<FormSummary> getUserForms(String username) {
        User user = getUser(username);
        // We look in the 'forms' table for forms where the user_id matches.
        return formRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toSummary).toList();
    }

    // ── Detail ───────────────────────────────────────────────────────────────

    /**
     * Gets all the details of one form (including its questions/fields).
     */
    public FormDetail getFormDetail(Long id, String username) {
        // First, we make sure the user actually owns this form before showing it.
        Form form = getOwnedForm(id, username);
        return toDetail(form);
    }

    /**
     * This is for the public view. It finds a form by its secret 'publicId'.
     */
    public FormDetail getPublicForm(String publicId) {
        Form form = formRepository.findByPublicId(publicId)
                .orElseThrow(() -> new NoSuchElementException("Form not found"));
        // If the owner turned off the form, we don't let people see it.
        if (!form.isActive())
            throw new IllegalStateException("This form is not accepting responses");
        return toDetail(form);
    }

    // ── Create ───────────────────────────────────────────────────────────────

    /**
     * Creates a brand new form in the database.
     * @Transactional means "either save EVERYTHING or save NOTHING if there's an error."
     */
    @Transactional
    public FormDetail createForm(CreateFormRequest req, String username) {
        User user = getUser(username);
        // We build the core Form object first.
        Form form = Form.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .publicId(UUID.randomUUID().toString()) // Generates a unique secret ID.
                .active(true)
                .user(user)
                .build();
        formRepository.save(form); // Saves the form to the database.

        // Then we save each question (field) that belongs to this form.
        saveFields(form, req.getFields());
        return toDetail(formRepository.findById(form.getId()).orElseThrow());
    }

    // ── Update ───────────────────────────────────────────────────────────────

    /**
     * Updates an existing form's title, description, and its fields.
     */
    @Transactional
    public FormDetail updateForm(Long id, UpdateFormRequest req, String username) {
        Form form = getOwnedForm(id, username);
        form.setTitle(req.getTitle());
        form.setDescription(req.getDescription());
        form.setActive(req.isActive());

        // To update fields, we delete the old ones and save the new ones.
        // This is a simple way to handle adding, removing, or reordering questions.
        fieldRepository.deleteByFormId(form.getId());
        if (req.getFields() != null) {
            saveFields(form, req.getFields());
        }

        return toDetail(formRepository.findById(form.getId()).orElseThrow());
    }

    // ── Delete ───────────────────────────────────────────────────────────────

    /**
     * Deletes a form and all its related questions and answers from the database.
     */
    @Transactional
    public void deleteForm(Long id, String username) {
        Form form = getOwnedForm(id, username);
        formRepository.delete(form);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    /**
     * A helper method to save a list of form questions (fields) to the database.
     */
    private void saveFields(Form form, List<FormFieldRequest> fieldRequests) {
        if (fieldRequests == null) return;
        // i helps us keep track of the order of questions.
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

    /**
     * A helper to find a form and verify that the current user is the owner.
     * This prevents User A from deleting User B's forms!
     */
    private Form getOwnedForm(Long id, String username) {
        User user = getUser(username);
        Form form = formRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Form not found"));
        if (!form.getUser().getId().equals(user.getId()))
            throw new AccessDeniedException("You do not own this form");
        return form;
    }

    /**
     * A helper to find a user by their username.
     */
    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + username));
    }

    // ── Mappers ──────────────────────────────────────────────────────────────
    // These methods convert database "Models" into "DTOs" (Data Transfer Objects).
    // Models are for the database, DTOs are for sending data to the frontend.

    private FormSummary toSummary(Form form) {
        FormSummary s = new FormSummary();
        s.setId(form.getId());
        s.setTitle(form.getTitle());
        s.setDescription(form.getDescription());
        s.setPublicId(form.getPublicId());
        s.setActive(form.isActive());
        s.setCreatedAt(form.getCreatedAt());
        s.setUpdatedAt(form.getUpdatedAt());
        // Count how many questions this form has.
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
        // Get all questions and convert them to DTOs as well.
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
