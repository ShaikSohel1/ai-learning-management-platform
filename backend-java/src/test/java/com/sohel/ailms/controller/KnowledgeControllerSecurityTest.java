package com.sohel.ailms.controller;

import com.sohel.ailms.entity.User;
import com.sohel.ailms.security.CustomUserDetails;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class KnowledgeControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    private UsernamePasswordAuthenticationToken authForRole(String role) {
        User u = User.builder()
                .id(20)
                .email(role.toLowerCase() + "@test.com")
                .name(role + " User")
                .password("encoded")
                .role(role)
                .department("Engineering")
                .build();
        CustomUserDetails details = new CustomUserDetails(u);
        return new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities());
    }

    @Test
    @DisplayName("POST /knowledge/upload, /reindex, DELETE /{id} - 403 for regular User")
    void knowledgeMutations_RegularUser_ReturnsForbidden() throws Exception {
        var userAuth = authForRole("User");
        MockMultipartFile file = new MockMultipartFile("file", "notes.txt", "text/plain", "Enterprise doc".getBytes());

        mockMvc.perform(multipart("/knowledge/upload").file(file).with(authentication(userAuth)))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/knowledge/reindex").with(authentication(userAuth)))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/knowledge/nonexistent-id").with(authentication(userAuth)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST /knowledge/upload - 201 Created for Instructor")
    void knowledgeUpload_Instructor_ReturnsCreated() throws Exception {
        var instructorAuth = authForRole("Instructor");
        MockMultipartFile file = new MockMultipartFile("file", "policy.txt", "text/plain", "Leave policy details.".getBytes());

        mockMvc.perform(multipart("/knowledge/upload").file(file).with(authentication(instructorAuth)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.document_name").value("policy.txt"));
    }

    @Test
    @DisplayName("POST /knowledge/ask - 400 when neither query nor question is provided")
    void knowledgeAsk_EmptyQuery_ReturnsBadRequest() throws Exception {
        var userAuth = authForRole("User");

        mockMvc.perform(post("/knowledge/ask")
                        .with(authentication(userAuth))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }
}
