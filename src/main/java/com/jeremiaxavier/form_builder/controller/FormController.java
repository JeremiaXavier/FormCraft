package com.jeremiaxavier.form_builder.controller;

import com.jeremiaxavier.form_builder.dto.FormDto.*;
import com.jeremiaxavier.form_builder.dto.ResponseDto.FormResponseDetail;
import com.jeremiaxavier.form_builder.service.FormService;
import com.jeremiaxavier.form_builder.service.ResponseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * The FormController is responsible for managing "Forms". 
 * Users can create new forms, see a list of their forms, edit them, or delete them.
 * It's like the admin dashboard for your custom forms.
 */
@RestController
@RequestMapping("/api/forms")
@RequiredArgsConstructor
public class FormController {

    private final FormService formService;
    private final ResponseService responseService;

    /**
     * Gets a list of all forms that belong to the currently logged-in user.
     */
    @GetMapping
    public ResponseEntity<List<FormSummary>> listForms(
            @AuthenticationPrincipal UserDetails user) {
        // user.getUsername() gets the name of the person who is logged in.
        return ResponseEntity.ok(formService.getUserForms(user.getUsername()));
    }

    /**
     * Gets detailed information about one specific form using its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<FormDetail> getForm(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(formService.getFormDetail(id, user.getUsername()));
    }

    /**
     * Creates a new form. This is called when you hit 'Save' after building a form.
     */
    @PostMapping
    public ResponseEntity<FormDetail> createForm(
            @Valid @RequestBody CreateFormRequest req,
            @AuthenticationPrincipal UserDetails user) {
        // We return a '201 Created' status code to say "Success, it's been made!"
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(formService.createForm(req, user.getUsername()));
    }

    /**
     * Updates an existing form (e.g., changing the title or adding a field).
     */
    @PutMapping("/{id}")
    public ResponseEntity<FormDetail> updateForm(
            @PathVariable Long id,
            @Valid @RequestBody UpdateFormRequest req,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(formService.updateForm(id, req, user.getUsername()));
    }

    /**
     * Permanently deletes a form and all its data.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteForm(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        formService.deleteForm(id, user.getUsername());
        // '204 No Content' means "I did it, and there's nothing else to say."
        return ResponseEntity.noContent().build();
    }

    /**
     * Retrieves all the answers (responses) people have submitted for a specific form.
     */
    @GetMapping("/{id}/responses")
    public ResponseEntity<List<FormResponseDetail>> getResponses(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(responseService.getResponses(id, user.getUsername()));
    }
}
