package com.portfolio;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.model.User;
import com.portfolio.repository.UserRepository;
import com.portfolio.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "app.admin.username=tester",
        "app.admin.password=test-password",
        "spring.datasource.url=jdbc:h2:mem:apitests;DB_CLOSE_DELAY=-1;MODE=PostgreSQL"
})
@AutoConfigureMockMvc
class ApiTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;
    @Autowired AuthService auth;

    private String token() {
        return auth.authenticate("tester", "test-password").orElseThrow();
    }

    private MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body)
                .header("Authorization", "Bearer " + token());
    }

    private MockHttpServletRequestBuilder login(String password, String address) {
        return post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"tester\",\"password\":\"" + password + "\"}")
                .with(request -> {
                    request.setRemoteAddr(address);
                    return request;
                });
    }

    @Test
    void portfolioIsPublic() throws Exception {
        mvc.perform(get("/api/portfolio")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.personalInfo.fullName").isNotEmpty())
                .andExpect(jsonPath("$.data.skills", hasSize(4)));
    }

    @Test
    void adminRoutesRequireAToken() throws Exception {
        mvc.perform(delete("/api/admin/projects/1")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
        mvc.perform(delete("/api/admin/projects/1").header("Authorization", "Bearer nope"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void preflightIsAllowedWithoutAToken() throws Exception {
        mvc.perform(options("/api/admin/profile").header("Origin", "https://example.com")
                        .header("Access-Control-Request-Method", "PUT")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().exists("Access-Control-Allow-Origin"));
    }

    @Test
    void passwordIsHashed() {
        String stored = users.findByUsername("tester").orElseThrow().getPassword();
        assertTrue(stored.startsWith("$2"));
    }

    @Test
    void plainTextPasswordIsUpgradedAndStillWorks() {
        users.save(new User("legacy", "old-password", "ROLE_ADMIN"));
        AuthService legacy = new AuthService(users, "legacy", "", Duration.ofHours(1));
        legacy.initAdminUser();
        assertTrue(users.findByUsername("legacy").orElseThrow().getPassword().startsWith("$2"));
        assertTrue(legacy.authenticate("legacy", "old-password").isPresent());
    }

    @Test
    void sessionsExpire() {
        AuthService expiring = new AuthService(users, "tester", "test-password", Duration.ZERO);
        String token = expiring.authenticate("tester", "test-password").orElseThrow();
        assertFalse(expiring.validateAdminToken(token));
    }

    @Test
    void repeatedFailedLoginsAreBlockedPerClient() throws Exception {
        for (int i = 0; i < 5; i++) {
            mvc.perform(login("wrong", "203.0.113.7")).andExpect(status().isUnauthorized());
        }
        mvc.perform(login("test-password", "203.0.113.7")).andExpect(status().isTooManyRequests());
        mvc.perform(login("test-password", "203.0.113.8")).andExpect(status().isOk());
    }

    @Test
    void certificationsAreStored() throws Exception {
        mvc.perform(json(put("/api/admin/certifications"), "[\"B\",\"A\"]")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data", contains("B", "A")));
        mvc.perform(get("/api/portfolio")).andExpect(jsonPath("$.data.certifications", contains("B", "A")));
        mvc.perform(json(put("/api/admin/certifications"), "[\" \"]")).andExpect(status().isBadRequest());
    }

    @Test
    void projectLifecycle() throws Exception {
        // An id in the body must not overwrite the seeded project.
        String body = mvc.perform(json(post("/api/admin/projects"), "{\"id\":1,\"title\":\"New\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.id", not(1)))
                .andReturn().getResponse().getContentAsString();
        long id = mapper.readTree(body).at("/data/id").asLong();
        mvc.perform(json(delete("/api/admin/projects/" + id), "")).andExpect(status().isOk());
        mvc.perform(json(delete("/api/admin/projects/" + id), "")).andExpect(status().isNotFound());
        mvc.perform(json(post("/api/admin/projects"), "{}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/admin/projects"), "{\"title\":\"" + "x".repeat(300) + "\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message", containsString("title")));
    }

    @Test
    void subProjectLifecycle() throws Exception {
        String body = mvc.perform(json(post("/api/admin/subprojects"), "{\"name\":\"Temp\",\"bullets\":[\"x\"]}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.id").isNumber())
                .andReturn().getResponse().getContentAsString();
        long id = mapper.readTree(body).at("/data/id").asLong();
        mvc.perform(get("/api/portfolio"))
                .andExpect(jsonPath("$.data.experiences[0].subProjects[*].name", hasItem("Temp")));
        mvc.perform(json(delete("/api/admin/subprojects/" + id), "")).andExpect(status().isOk());
        mvc.perform(get("/api/portfolio"))
                .andExpect(jsonPath("$.data.experiences[0].subProjects[*].name", not(hasItem("Temp"))));
    }
}
