package com.sohel.ailms.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sohel.ailms.dto.auth.MessageResponse;
import com.sohel.ailms.dto.auth.UpdatePasswordRequest;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthSecurityHardeningTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @Test
    @DisplayName("POST /auth/update-password - 401 Unauthorized when unauthenticated")
    void updatePassword_Unauthenticated_ReturnsUnauthorized() throws Exception {
        UpdatePasswordRequest request = UpdatePasswordRequest.builder()
                .currentPassword("OldPass123!")
                .newPassword("NewPass123!")
                .build();

        mockMvc.perform(post("/auth/update-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /auth/update-password - 200 OK when authenticated")
    void updatePassword_Authenticated_ReturnsOk() throws Exception {
        User u = User.builder()
                .id(7)
                .email("user@test.com")
                .name("Test User")
                .password("encoded")
                .role("User")
                .build();
        CustomUserDetails details = new CustomUserDetails(u);
        var auth = new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities());

        UpdatePasswordRequest request = UpdatePasswordRequest.builder()
                .currentPassword("OldPass123!")
                .newPassword("NewPass123!")
                .build();

        when(authService.changeAuthenticatedUserPassword(eq(7), eq("OldPass123!"), eq("NewPass123!")))
                .thenReturn(MessageResponse.builder().success(true).message("Password updated successfully").build());

        mockMvc.perform(post("/auth/update-password")
                        .with(authentication(auth))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("Actuator health is public, while other actuator endpoints require ADMIN")
    void actuatorEndpoints_EnforceAdmin() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/actuator/metrics"))
                .andExpect(status().isUnauthorized());
    }
}
