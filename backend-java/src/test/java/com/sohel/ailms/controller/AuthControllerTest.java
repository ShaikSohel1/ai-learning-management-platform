package com.sohel.ailms.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sohel.ailms.dto.auth.AuthResponse;
import com.sohel.ailms.dto.auth.LoginRequest;
import com.sohel.ailms.dto.auth.MessageResponse;
import com.sohel.ailms.dto.auth.RegisterRequest;
import com.sohel.ailms.dto.auth.UserResponse;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthService authService;

    @Test
    @DisplayName("POST /auth/register - 201 Created on valid registration")
    void register_ValidPayload_ReturnsCreated() throws Exception {
        RegisterRequest request = RegisterRequest.builder()
                .email("newuser@example.com")
                .password("Secur3P@ssword")
                .name("New User")
                .department("Engineering")
                .build();

        MessageResponse mockResponse = MessageResponse.builder()
                .success(true)
                .message("User registered successfully")
                .id(1)
                .email("newuser@example.com")
                .build();

        when(authService.registerUser(any(RegisterRequest.class))).thenReturn(mockResponse);

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.email").value("newuser@example.com"));
    }

    @Test
    @DisplayName("POST /auth/register - 400 Bad Request when email is invalid")
    void register_InvalidEmail_ReturnsBadRequest() throws Exception {
        RegisterRequest request = RegisterRequest.builder()
                .email("not-an-email")
                .password("123")
                .name("")
                .build();

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("POST /auth/login - 200 OK on valid credentials")
    void login_ValidPayload_ReturnsOk() throws Exception {
        LoginRequest request = LoginRequest.builder()
                .email("existing@example.com")
                .password("Secur3P@ssword")
                .build();

        AuthResponse mockResponse = AuthResponse.builder()
                .accessToken("login-token-xyz")
                .tokenType("bearer")
                .build();

        when(authService.loginUser(any(LoginRequest.class))).thenReturn(mockResponse);

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.access_token").value("login-token-xyz"));
    }

    @Test
    @DisplayName("GET /auth/me - 401 Unauthorized without JWT")
    void getCurrentUser_Unauthenticated_ReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /auth/me - 200 OK when authenticated")
    void getCurrentUser_Authenticated_ReturnsUser() throws Exception {
        com.sohel.ailms.entity.User userEntity = com.sohel.ailms.entity.User.builder()
                .id(5)
                .email("learner@example.com")
                .name("Learner")
                .password("secret")
                .role("User")
                .department("Engineering")
                .build();

        CustomUserDetails userDetails = new CustomUserDetails(userEntity);

        UserResponse user = UserResponse.builder()
                .id(5)
                .email("learner@example.com")
                .name("Learner")
                .role("User")
                .department("Engineering")
                .build();

        when(authService.getCurrentUser(5)).thenReturn(user);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

        mockMvc.perform(get("/auth/me").with(authentication(auth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("learner@example.com"));
    }
}
