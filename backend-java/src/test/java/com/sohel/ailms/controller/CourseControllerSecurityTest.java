package com.sohel.ailms.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sohel.ailms.dto.course.CourseCreateRequest;
import com.sohel.ailms.dto.course.CourseResponse;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.CourseService;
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
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CourseControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CourseService courseService;

    @Test
    @DisplayName("GET /courses - 200 OK (Public access without authentication)")
    void getCourses_Public_ReturnsOk() throws Exception {
        when(courseService.getAllCourses(any(), any(), any(), any(), anyInt(), anyInt()))
                .thenReturn(List.of(
                        CourseResponse.builder().id(1).title("Public Java Course").build()
                ));

        mockMvc.perform(get("/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Public Java Course"));
    }

    @Test
    @DisplayName("POST /courses - 401 Unauthorized when unauthenticated")
    void createCourse_Unauthenticated_ReturnsUnauthorized() throws Exception {
        CourseCreateRequest request = CourseCreateRequest.builder()
                .title("Unauthorized Course Creation")
                .description("Should fail with 401")
                .category("Engineering")
                .difficulty("Beginner")
                .build();

        mockMvc.perform(post("/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /courses - 403 Forbidden when authenticated as regular User (RBAC)")
    void createCourse_RegularUser_ReturnsForbidden() throws Exception {
        com.sohel.ailms.entity.User userEntity = com.sohel.ailms.entity.User.builder()
                .id(10)
                .email("student@test.com")
                .name("Student")
                .password("secret")
                .role("User")
                .department("Engineering")
                .build();

        CustomUserDetails user = new CustomUserDetails(userEntity);

        CourseCreateRequest request = CourseCreateRequest.builder()
                .title("Student Trying to Create Course")
                .description("Should fail with 403 Forbidden")
                .category("Engineering")
                .difficulty("Beginner")
                .duration(10)
                .build();

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());

        mockMvc.perform(post("/courses")
                        .with(authentication(auth))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST /courses - 201 Created when authenticated as ADMIN")
    void createCourse_AdminRole_ReturnsCreated() throws Exception {
        com.sohel.ailms.entity.User adminEntity = com.sohel.ailms.entity.User.builder()
                .id(1)
                .email("admin@test.com")
                .name("Admin")
                .password("secret")
                .role("Admin")
                .department("Executive")
                .build();

        CustomUserDetails admin = new CustomUserDetails(adminEntity);

        CourseCreateRequest request = CourseCreateRequest.builder()
                .title("Spring Cloud & Microservices")
                .description("Distributed systems architecture")
                .category("Cloud")
                .difficulty("Advanced")
                .duration(20)
                .build();

        CourseResponse created = CourseResponse.builder()
                .id(201)
                .title("Spring Cloud & Microservices")
                .category("Cloud")
                .difficulty("Advanced")
                .createdBy(1)
                .build();

        when(courseService.createCourse(any(CourseCreateRequest.class), any())).thenReturn(created);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(admin, null, admin.getAuthorities());

        mockMvc.perform(post("/courses")
                        .with(authentication(auth))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(201))
                .andExpect(jsonPath("$.title").value("Spring Cloud & Microservices"));
    }
}
