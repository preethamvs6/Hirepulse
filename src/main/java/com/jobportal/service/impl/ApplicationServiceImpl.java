package com.jobportal.service.impl;

import com.jobportal.dto.request.ApplicationStatusUpdateRequest;
import com.jobportal.dto.response.ApplicationResponse;
import com.jobportal.dto.response.PageResponse;
import com.jobportal.entity.Application;
import com.jobportal.entity.ApplicationStatus;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.exception.InvalidFileException;
import com.jobportal.exception.InvalidStateTransitionException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.UnauthorizedAccessException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.ApplicationService;
import com.jobportal.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional
    public ApplicationResponse applyForJob(UserPrincipal currentUser, Long jobId, MultipartFile resumeFile, String coverNote) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        if (!job.getIsActive()) {
            throw new InvalidFileException("Cannot apply to an inactive job posting");
        }

        if (applicationRepository.existsByJobIdAndCandidateId(jobId, currentUser.getId())) {
            throw new InvalidFileException("You have already applied for this job");
        }

        User candidate = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        String resumeUrl = fileStorageService.storeFile(resumeFile);

        Application application = Application.builder()
                .job(job)
                .candidate(candidate)
                .resumeUrl(resumeUrl)
                .coverNote(coverNote)
                .status(ApplicationStatus.APPLIED)
                .appliedDate(LocalDateTime.now())
                .build();

        Application savedApplication = applicationRepository.save(application);
        return mapToResponse(savedApplication);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> getCandidateApplications(UserPrincipal currentUser, Pageable pageable) {
        Page<Application> appPage = applicationRepository.findByCandidateId(currentUser.getId(), pageable);
        Page<ApplicationResponse> dtoPage = appPage.map(this::mapToResponse);
        return PageResponse.fromPage(dtoPage);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> getJobApplicationsForEmployer(UserPrincipal currentUser, Long jobId, Pageable pageable) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        // Ownership check: employer must own the job
        if (!job.getEmployer().getId().equals(currentUser.getId())) {
            throw new UnauthorizedAccessException("You are not authorized to view applications for this job");
        }

        Page<Application> appPage = applicationRepository.findByJobId(jobId, pageable);
        Page<ApplicationResponse> dtoPage = appPage.map(this::mapToResponse);
        return PageResponse.fromPage(dtoPage);
    }

    @Override
    @Transactional
    public ApplicationResponse updateApplicationStatus(UserPrincipal currentUser, Long applicationId, ApplicationStatusUpdateRequest request) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application", "id", applicationId));

        // Ownership check: employer must own the job posting
        if (!application.getJob().getEmployer().getId().equals(currentUser.getId())) {
            throw new UnauthorizedAccessException("You are not authorized to update applications for this job posting");
        }

        validateStatusTransition(application.getStatus(), request.getStatus());

        application.setStatus(request.getStatus());
        Application updatedApplication = applicationRepository.save(application);
        return mapToResponse(updatedApplication);
    }

    private void validateStatusTransition(ApplicationStatus currentStatus, ApplicationStatus newStatus) {
        if (currentStatus == newStatus) {
            return;
        }

        switch (currentStatus) {
            case APPLIED:
                if (newStatus == ApplicationStatus.SHORTLISTED || newStatus == ApplicationStatus.REJECTED) {
                    return;
                }
                break;
            case SHORTLISTED:
                if (newStatus == ApplicationStatus.HIRED || newStatus == ApplicationStatus.REJECTED) {
                    return;
                }
                break;
            case REJECTED:
            case HIRED:
                throw new InvalidStateTransitionException(
                        String.format("Cannot transition application status from terminal state '%s' to '%s'", currentStatus, newStatus)
                );
            default:
                break;
        }

        throw new InvalidStateTransitionException(
                String.format("Invalid status transition from '%s' to '%s'", currentStatus, newStatus)
        );
    }

    private ApplicationResponse mapToResponse(Application application) {
        return ApplicationResponse.builder()
                .id(application.getId())
                .jobId(application.getJob().getId())
                .jobTitle(application.getJob().getTitle())
                .candidateId(application.getCandidate().getId())
                .candidateName(application.getCandidate().getName())
                .candidateEmail(application.getCandidate().getEmail())
                .resumeUrl(application.getResumeUrl())
                .coverNote(application.getCoverNote())
                .status(application.getStatus())
                .appliedDate(application.getAppliedDate())
                .build();
    }
}
