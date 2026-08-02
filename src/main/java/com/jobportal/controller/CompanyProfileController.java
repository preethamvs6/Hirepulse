package com.jobportal.controller;

import com.jobportal.dto.request.CompanyProfileRequest;
import com.jobportal.dto.response.CompanyProfileResponse;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.CompanyProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employer/profile")
@RequiredArgsConstructor
public class CompanyProfileController {

    private final CompanyProfileService companyProfileService;

    @GetMapping
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<CompanyProfileResponse> getCompanyProfile(
            @AuthenticationPrincipal UserPrincipal currentUser
    ) {
        CompanyProfileResponse profile = companyProfileService.getProfile(currentUser);
        return ResponseEntity.ok(profile);
    }

    @PutMapping
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<CompanyProfileResponse> updateCompanyProfile(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody CompanyProfileRequest request
    ) {
        CompanyProfileResponse updatedProfile = companyProfileService.updateProfile(currentUser, request);
        return ResponseEntity.ok(updatedProfile);
    }
}
