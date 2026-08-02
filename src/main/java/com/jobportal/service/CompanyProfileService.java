package com.jobportal.service;

import com.jobportal.dto.request.CompanyProfileRequest;
import com.jobportal.dto.response.CompanyProfileResponse;
import com.jobportal.security.UserPrincipal;

public interface CompanyProfileService {
    CompanyProfileResponse getProfile(UserPrincipal currentUser);
    CompanyProfileResponse updateProfile(UserPrincipal currentUser, CompanyProfileRequest request);
}
