package com.shoetracker.notification.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ConfirmationEmailRequest(
        @NotBlank @Email String email,
        @NotBlank String confirmationUrl
) {
}
