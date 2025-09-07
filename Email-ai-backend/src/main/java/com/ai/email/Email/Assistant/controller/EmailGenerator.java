package com.ai.email.Email.Assistant.controller;

import com.ai.email.Email.Assistant.model.EmailRequest;
import com.ai.email.Email.Assistant.service.EmailGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(origins = "*")
public class EmailGenerator {
    @Autowired
    private EmailGeneratorService emailGeneratorService;
    @PostMapping("/generate")
    public ResponseEntity<String> generateEmail(@RequestBody EmailRequest emailRequest) {
        String response = String.valueOf(emailGeneratorService.generateEmailReply(emailRequest));

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
