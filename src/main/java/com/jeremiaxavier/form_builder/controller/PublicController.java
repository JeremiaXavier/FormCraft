package com.jeremiaxavier.form_builder.controller;

import com.jeremiaxavier.form_builder.dto.FormDto.FormDetail;
import com.jeremiaxavier.form_builder.dto.ResponseDto.SubmitResponseRequest;
import com.jeremiaxavier.form_builder.service.FormService;
import com.jeremiaxavier.form_builder.service.ResponseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * The PublicController is special because it allows anyone to access it,
 * even if they aren't logged in. This is necessary so people can actually
 * FILL OUT your forms without needing an account on your site.
 */
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final FormService formService;
    private final ResponseService responseService;

    /** 
     * This method lets a respondent see the questions in a form so they can answer them.
     * It uses a "publicId" (a long, secret-looking string) instead of a simple number
     * to make it harder for people to guess other forms.
     */
    @GetMapping("/forms/{publicId}")
    public ResponseEntity<FormDetail> getPublicForm(@PathVariable String publicId) {
        return ResponseEntity.ok(formService.getPublicForm(publicId));
    }

    /** 
     * This is the "Submit" button's destination. 
     * It saves the answers from the respondent into the database.
     */
    @PostMapping("/forms/{publicId}/submit")
    public ResponseEntity<Map<String, String>> submitResponse(
            @PathVariable String publicId,
            @RequestBody SubmitResponseRequest req) {
        responseService.submitResponse(publicId, req);
        // We send back a generic "Thank you" message.
        return ResponseEntity.ok(Map.of("message", "Response submitted successfully"));
    }
}
