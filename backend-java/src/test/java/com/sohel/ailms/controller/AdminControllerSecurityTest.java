package com.sohel.ailms.controller;

import com.sohel.ailms.entity.User;
import com.sohel.ailms.security.CustomUserDetails;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    private UsernamePasswordAuthenticationToken authForRole(String role) {
        User u = User.builder()
                .id(10)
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
    @DisplayName("GET /admin/stats - 401 when unauthenticated")
    void adminStats_Unauthenticated_ReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/admin/stats"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /admin/stats, /admin/users, /admin/system-health - 403 for regular User")
    void adminEndpoints_RegularUser_ReturnsForbidden() throws Exception {
        var userAuth = authForRole("User");

        mockMvc.perform(get("/admin/stats").with(authentication(userAuth)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/admin/users").with(authentication(userAuth)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/admin/system-health").with(authentication(userAuth)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("GET /admin/system-health - 200 OK for ADMIN with live component checks")
    void adminSystemHealth_Admin_ReturnsOk() throws Exception {
        var adminAuth = authForRole("Admin");

        mockMvc.perform(get("/admin/system-health").with(authentication(adminAuth)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overall").value("HEALTHY"))
                .andExpect(jsonPath("$.components.database.status").value("HEALTHY"))
                .andExpect(jsonPath("$.components.agent_orchestrator.agents").value(8));
    }
}
