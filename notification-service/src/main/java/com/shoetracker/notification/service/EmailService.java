package com.shoetracker.notification.service;

import com.shoetracker.notification.dto.ConfirmationEmailRequest;
import com.shoetracker.notification.dto.EmailNotificationRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class EmailService {

    private static final double METERS_PER_KM = 1000.0;

    private final JavaMailSender mailSender;
    private final String from;

    public EmailService(JavaMailSender mailSender, @Value("${app.mail.from}") String from) {
        this.mailSender = mailSender;
        this.from = from;
    }

    public void sendMilestoneEmail(EmailNotificationRequest request) {
        double totalKm = request.totalDistanceMeters() / METERS_PER_KM;

        StringBuilder text = new StringBuilder();

        // The brand is optional
        if (request.shoeBrand() != null && !request.shoeBrand().isBlank()) {
            text.append(request.shoeBrand()).append(" ");
        }

        text.append(request.shoeName()).append(" ").append(request.message());
        // Locale.US: always a dot as the decimal separator
        text.append("\n\nTotal: ").append(String.format(Locale.US, "%.1f", totalKm)).append(" km");

        send(request.email(), "Your shoes reached a milestone", text.toString());
    }

    public void sendConfirmationEmail(ConfirmationEmailRequest request) {
        String text = "Confirm your email address to get notifications about your shoes:\n\n"
                + request.confirmationUrl()
                + "\n\nThe link works for 24 hours. If you didn't ask for this, you can ignore this email.";

        send(request.email(), "Confirm your email address", text);
    }

    private void send(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);

        mailSender.send(message);
    }
}
