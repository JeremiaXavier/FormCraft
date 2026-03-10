package com.jeremiaxavier.form_builder.controller;

import com.jeremiaxavier.form_builder.dto.FormDto.FormDetail;
import com.jeremiaxavier.form_builder.dto.ResponseDto.SubmitResponseRequest;
import com.jeremiaxavier.form_builder.service.FormService;
import com.jeremiaxavier.form_builder.service.ResponseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final FormService formService;
    private final ResponseService responseService;

    /** Get form structure (no auth required — used by respondents) */
    @GetMapping("/forms/{publicId}")
    public ResponseEntity<FormDetail> getPublicForm(@PathVariable String publicId) {
        return ResponseEntity.ok(formService.getPublicForm(publicId));
    }

    /** Submit a form response (no auth required) */
    @PostMapping("/forms/{publicId}/submit")
    public ResponseEntity<Map<String, String>> submitResponse(
            @PathVariable String publicId,
            @RequestBody SubmitResponseRequest req) {
        responseService.submitResponse(publicId, req);
        return ResponseEntity.ok(Map.of("message", "Response submitted successfully"));
    }
}
