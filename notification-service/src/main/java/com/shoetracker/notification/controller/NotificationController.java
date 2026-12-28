package com.shoetracker.notification.controller;

import com.shoetracker.notification.dto.ConfirmationEmailRequest;
import com.shoetracker.notification.dto.EmailNotificationRequest;
import com.shoetracker.notification.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@RestController
public class NotificationController {
    private final EmailService emailService;
    private final String apiKey;

    public NotificationController(EmailService emailService, @Value("${app.api-key}") String apiKey) {
        this.emailService = emailService;
        this.apiKey = apiKey;
    }

    @PostMapping("/notifications/email")
    public ResponseEntity<Void> sendEmail(@Valid @RequestBody EmailNotificationRequest emailNotificationRequest,
                                          @RequestHeader(name = "X-Api-Key", required = false) String receiveKey) {
        // The header is optional above so that a missing key gets this 401 instead of Spring's 400
        if (!isValidKey(receiveKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        emailService.sendMilestoneEmail(emailNotificationRequest);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/notifications/confirmation")
    public ResponseEntity<Void> sendConfirmation(@Valid @RequestBody ConfirmationEmailRequest confirmationEmailRequest,
                                                 @RequestHeader(name = "X-Api-Key", required = false) String receiveKey) {
        if (!isValidKey(receiveKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        emailService.sendConfirmationEmail(confirmationEmailRequest);

        return ResponseEntity.noContent().build();
    }

    private boolean isValidKey(String receiveKey) {
        if (receiveKey == null) {
            return false;
        }

        // Unlike equals, isEqual doesn't reveal through its timing how much of the key matched
        return MessageDigest.isEqual(
                receiveKey.getBytes(StandardCharsets.UTF_8),
                apiKey.getBytes(StandardCharsets.UTF_8)
        );
    }
}
