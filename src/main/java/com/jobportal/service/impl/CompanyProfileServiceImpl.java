package com.jobportal.service.impl;

import com.jobportal.dto.request.CompanyProfileRequest;
import com.jobportal.dto.response.CompanyProfileResponse;
import com.jobportal.entity.CompanyProfile;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.CompanyProfileRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.CompanyProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompanyProfileServiceImpl implements CompanyProfileService {

    private final CompanyProfileRepository companyProfileRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public CompanyProfileResponse getProfile(UserPrincipal currentUser) {
        CompanyProfile profile = companyProfileRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("CompanyProfile", "userId", currentUser.getId()));

        return mapToResponse(profile);
    }

    @Override
    @Transactional
    public CompanyProfileResponse updateProfile(UserPrincipal currentUser, CompanyProfileRequest request) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        CompanyProfile profile = companyProfileRepository.findByUserId(currentUser.getId())
                .orElseGet(() -> CompanyProfile.builder().user(user).build());

        profile.setCompanyName(request.getCompanyName());
        profile.setDescription(request.getDescription());
        profile.setWebsite(request.getWebsite());
        profile.setLocation(request.getLocation());

        CompanyProfile updatedProfile = companyProfileRepository.save(profile);
        return mapToResponse(updatedProfile);
    }

    private CompanyProfileResponse mapToResponse(CompanyProfile profile) {
        return CompanyProfileResponse.builder()
                .id(profile.getId())
                .employerId(profile.getUser().getId())
                .companyName(profile.getCompanyName())
                .description(profile.getDescription())
                .website(profile.getWebsite())
                .location(profile.getLocation())
                .build();
    }
}
