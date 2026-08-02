package com.jobportal.controller;

import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.response.ApplicationResponse;
import com.jobportal.dto.response.PageResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping(value = "/jobs/{id}/apply", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApplicationResponse> applyForJob(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable("id") Long jobId,
            @RequestParam("resume") MultipartFile resume,
            @RequestParam(value = "coverNote", required = false) String coverNote
    ) {
        ApplicationResponse response = applicationService.applyForJob(currentUser, jobId, resume, coverNote);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/applications/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<PageResponse<ApplicationResponse>> getMyApplications(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("appliedDate").descending());
        PageResponse<ApplicationResponse> applications = applicationService.getCandidateApplications(currentUser, pageable);
        return ResponseEntity.ok(applications);
    }

    @GetMapping("/jobs/{id}/applications")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<PageResponse<ApplicationResponse>> getJobApplications(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable("id") Long jobId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("appliedDate").descending());
        PageResponse<ApplicationResponse> applications = applicationService.getJobApplicationsForEmployer(currentUser, jobId, pageable);
        return ResponseEntity.ok(applications);
    }

    @PutMapping("/applications/{id}/status")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable("id") Long applicationId,
            @Valid @RequestBody ApplicationStatusUpdateRequest request
    ) {
        ApplicationResponse updatedApplication = applicationService.updateApplicationStatus(currentUser, applicationId, request);
        return ResponseEntity.ok(updatedApplication);
    }
}
