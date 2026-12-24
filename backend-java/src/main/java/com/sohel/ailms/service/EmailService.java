package com.sohel.ailms.service;

import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Value("${resend.api-key:}")
    private String resendApiKey;

    @Value("${resend.from-email:AI Learning Platform <onboarding@resend.dev>}")
    private String fromEmail;

    @Value("${cors.allowed-origins:http://localhost:5173}")
    private String frontendOrigins;

    @Value("${app.frontend-url:}")
    private String configuredFrontendUrl;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = JsonMapper.builder().build();

    public boolean sendPasswordResetEmail(String toEmail, String userName, String resetToken) {
        String frontendUrl = (configuredFrontendUrl != null && !configuredFrontendUrl.isBlank())
                ? configuredFrontendUrl.trim().replaceAll("/$", "")
                : frontendOrigins.split(",")[0].trim().replaceAll("/$", "");
        String resetLink = frontendUrl + "/reset-password?token=" + resetToken;
        String safeName = HtmlUtils.htmlEscape(userName != null && !userName.isBlank() ? userName : "Learner");
        String safeLink = HtmlUtils.htmlEscape(resetLink);

        String htmlContent = """
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>Reset Your Password</title>
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0F172A; color: #F8FAFC; margin: 0; padding: 40px 20px; }
                .container { max-width: 560px; margin: 0 auto; background: #1E293B; border: 1px solid #334155; border-radius: 16px; padding: 36px; }
                .brand-title { font-size: 20px; font-weight: 800; color: #38BDF8; margin-bottom: 24px; }
                h1 { font-size: 22px; font-weight: 700; color: #F8FAFC; margin: 0 0 12px 0; }
                p { font-size: 15px; line-height: 1.6; color: #94A3B8; margin-bottom: 24px; }
                .button-wrapper { text-align: center; margin: 32px 0; }
                .reset-button { display: inline-block; background: linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%); color: #FFFFFF !important; font-weight: 600; font-size: 15px; padding: 14px 32px; border-radius: 10px; text-decoration: none; }
                .fallback-box { background: #0F172A; border: 1px solid #334155; border-radius: 8px; padding: 12px; word-break: break-all; font-size: 13px; color: #38BDF8; margin-bottom: 24px; }
                .notice { font-size: 13px; color: #64748B; border-top: 1px solid #334155; padding-top: 20px; margin-top: 32px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="brand-title">AI Learning Platform</div>
                <h1>Password Reset Request</h1>
                <p>Hello %s,</p>
                <p>We received a request to reset the password for your AI Learning Platform account. Click below to proceed:</p>
                <div class="button-wrapper">
                  <a href="%s" class="reset-button" target="_blank">Reset Password</a>
                </div>
                <p>Or copy and paste this link into your browser:</p>
                <div class="fallback-box">%s</div>
                <p><strong>Security Notice:</strong> This reset link will expire in <strong>30 minutes</strong> and can only be used once.</p>
                <div class="notice">If you did not request this, you can safely ignore this email.</div>
              </div>
            </body>
            </html>
            """.formatted(safeName, safeLink, safeLink);

        if (resendApiKey == null || resendApiKey.isBlank()) {
            log.warn("[Resend Email Service] RESEND_API_KEY is not configured; skipping password reset email dispatch.");
            return false;
        }

        try {
            Map<String, Object> requestBody = Map.of(
                    "from", fromEmail,
                    "to", List.of(toEmail),
                    "subject", "Reset your AI Learning Platform password",
                    "html", htmlContent
            );

            String jsonPayload = objectMapper.writeValueAsString(requestBody);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("[Resend Email Service] Reset email successfully dispatched to {}. Response: {}", toEmail, response.body());
                return true;
            } else {
                log.error("[Resend Email Service] Failed to send email to {}. Status: {}, Body: {}", toEmail, response.statusCode(), response.body());
                return false;
            }
        } catch (Exception e) {
            log.error("[Resend Email Service] Error sending email to {}: {}", toEmail, e.getMessage());
            return false;
        }
    }

    public boolean sendVerificationEmail(String toEmail, String userName, String verificationToken) {
        String frontendUrl = (configuredFrontendUrl != null && !configuredFrontendUrl.isBlank())
                ? configuredFrontendUrl.trim().replaceAll("/$", "")
                : frontendOrigins.split(",")[0].trim().replaceAll("/$", "");
        String verificationLink = frontendUrl + "/verify-email?token=" + verificationToken;
        String safeName = HtmlUtils.htmlEscape(userName != null && !userName.isBlank() ? userName : "Learner");
        String safeLink = HtmlUtils.htmlEscape(verificationLink);

        if (mailHost == null || mailHost.isBlank() || mailSender == null) {
            log.info("[Email Verification (Local Console)] Verification link for {}: {}", toEmail, verificationLink);
            return false;
        }

        String htmlContent = """
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>Verify your Tracepath email</title>
            </head>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #09090b; color: #f4f4f5; margin: 0; padding: 40px 20px;">
              <div style="max-width: 560px; margin: 0 auto; background: #121317; border: 1px solid #27272a; border-radius: 14px; padding: 32px;">
                <div style="font-size: 18px; font-weight: 700; color: #f97316; margin-bottom: 20px;">Tracepath</div>
                <h1 style="font-size: 20px; font-weight: 600; color: #ffffff; margin: 0 0 12px 0;">Verify your email address</h1>
                <p style="font-size: 14px; line-height: 1.6; color: #a1a1aa; margin-bottom: 24px;">Hello %s, please confirm your email address to activate your Tracepath workspace.</p>
                <div style="text-align: center; margin: 28px 0;">
                  <a href="%s" target="_blank" style="display: inline-block; background: #ffffff; color: #09090b; font-weight: 600; font-size: 14px; padding: 12px 28px; border-radius: 8px; text-decoration: none;">Verify Email</a>
                </div>
                <p style="font-size: 12px; color: #71717a; word-break: break-all;">Or copy and paste this link: <a href="%s" style="color: #f97316;">%s</a></p>
                <p style="font-size: 12px; color: #71717a; border-top: 1px solid #27272a; padding-top: 16px; margin-top: 24px;">This verification link expires in 24 hours.</p>
              </div>
            </body>
            </html>
            """.formatted(safeName, safeLink, safeLink, safeLink);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (mailUsername != null && !mailUsername.isBlank()) {
                helper.setFrom(mailUsername);
            }
            helper.setTo(toEmail);
            helper.setSubject("Verify your Tracepath email");
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("[SMTP Email Service] Verification email sent to {}", toEmail);
            return true;
        } catch (Exception e) {
            log.error("[SMTP Email Service] Failed to send verification email to {}: {}. Link: {}", toEmail, e.getMessage(), verificationLink);
            return false;
        }
    }
}
