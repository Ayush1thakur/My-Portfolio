package com.portfolio.controller;

import com.portfolio.model.*;
import com.portfolio.service.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Write operations. Authentication is enforced by AdminAuthInterceptor for every route here. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final PortfolioService portfolioService;

    public AdminController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @PutMapping("/profile")
    public ApiResponse<PersonalInfo> updateProfile(@Valid @RequestBody PersonalInfo profile) {
        return ApiResponse.ok("Profile updated successfully", portfolioService.updatePersonalInfo(profile));
    }

    @PostMapping("/projects")
    public ResponseEntity<ApiResponse<Project>> createProject(@Valid @RequestBody Project project) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Project created successfully", portfolioService.createProject(project)));
    }

    @PutMapping("/projects/{id}")
    public ApiResponse<Project> updateProject(@PathVariable Long id, @Valid @RequestBody Project project) {
        return ApiResponse.ok("Project updated successfully", portfolioService.updateProject(id, project));
    }

    @DeleteMapping("/projects/{id}")
    public ApiResponse<String> deleteProject(@PathVariable Long id) {
        portfolioService.deleteProject(id);
        return ApiResponse.ok("Project deleted successfully", "Deleted ID: " + id);
    }

    @PostMapping("/subprojects")
    public ResponseEntity<ApiResponse<SubProject>> addSubProject(
            @RequestParam(required = false) Long experienceId,
            @Valid @RequestBody SubProject subProject) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Company sub-project added successfully",
                        portfolioService.addSubProject(experienceId, subProject)));
    }

    @DeleteMapping("/subprojects/{id}")
    public ApiResponse<String> deleteSubProject(@PathVariable Long id) {
        portfolioService.deleteSubProject(id);
        return ApiResponse.ok("Company sub-project deleted successfully", "Deleted ID: " + id);
    }

    @PutMapping("/certifications")
    public ApiResponse<List<String>> updateCertifications(@RequestBody List<String> certs) {
        return ApiResponse.ok("Certifications updated successfully", portfolioService.updateCertifications(certs));
    }
}
