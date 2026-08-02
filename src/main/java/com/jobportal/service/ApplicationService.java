package com.jobportal.service;

import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.response.ApplicationResponse;
import com.jobportal.dto.response.PageResponse;
import com.jobportal.security.UserPrincipal;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface ApplicationService {
    ApplicationResponse applyForJob(UserPrincipal currentUser, Long jobId, MultipartFile resumeFile, String coverNote);

    PageResponse<ApplicationResponse> getCandidateApplications(UserPrincipal currentUser, Pageable pageable);

    PageResponse<ApplicationResponse> getJobApplicationsForEmployer(UserPrincipal currentUser, Long jobId, Pageable pageable);

    ApplicationResponse updateApplicationStatus(UserPrincipal currentUser, Long applicationId, ApplicationStatusUpdateRequest request);
}
