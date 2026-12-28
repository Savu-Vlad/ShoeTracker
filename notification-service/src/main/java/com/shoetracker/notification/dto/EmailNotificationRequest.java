package com.shoetracker.notification.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record EmailNotificationRequest(
        @NotBlank String notificationId,
        @NotBlank @Email String email,
        @NotBlank String shoeName,
        String shoeBrand,
        String imageUrl,
        @NotNull @Positive Double totalDistanceMeters,
        @NotBlank String message
) {
}
