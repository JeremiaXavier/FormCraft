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

@RestController
@RequestMapping("/api/forms")
@RequiredArgsConstructor
public class FormController {

    private final FormService formService;
    private final ResponseService responseService;

    @GetMapping
    public ResponseEntity<List<FormSummary>> listForms(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(formService.getUserForms(user.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FormDetail> getForm(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(formService.getFormDetail(id, user.getUsername()));
    }

    @PostMapping
    public ResponseEntity<FormDetail> createForm(
            @Valid @RequestBody CreateFormRequest req,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(formService.createForm(req, user.getUsername()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FormDetail> updateForm(
            @PathVariable Long id,
            @Valid @RequestBody UpdateFormRequest req,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(formService.updateForm(id, req, user.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteForm(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        formService.deleteForm(id, user.getUsername());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/responses")
    public ResponseEntity<List<FormResponseDetail>> getResponses(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(responseService.getResponses(id, user.getUsername()));
    }
}
