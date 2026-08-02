package com.jobportal.service.impl;

import com.jobportal.dto.request.JobCreateRequest;
import com.jobportal.dto.request.JobUpdateRequest;
import com.jobportal.dto.response.CompanyProfileResponse;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.PageResponse;
import com.jobportal.entity.*;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.UnauthorizedAccessException;
import com.jobportal.repository.CompanyProfileRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.JobSpecification;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserPrincipal;
import com.jobportal.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CompanyProfileRepository companyProfileRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponse> getAllJobs(
            String location,
            JobType jobType,
            ExperienceLevel experienceLevel,
            String keyword,
            Pageable pageable
    ) {
        Specification<Job> spec = JobSpecification.filterJobs(location, jobType, experienceLevel, keyword, true);
        Page<Job> jobPage = jobRepository.findAll(spec, pageable);
        Page<JobResponse> dtoPage = jobPage.map(this::mapToResponse);
        return PageResponse.fromPage(dtoPage);
    }

    @Override
    @Transactional(readOnly = true)
    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));
        return mapToResponse(job);
    }

    @Override
    @Transactional
    public JobResponse createJob(UserPrincipal currentUser, JobCreateRequest request) {
        User employer = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        Job job = Job.builder()
                .employer(employer)
                .title(request.getTitle())
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .location(request.getLocation())
                .jobType(request.getJobType())
                .experienceLevel(request.getExperienceLevel())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .postedDate(LocalDateTime.now())
                .isActive(true)
                .build();

        Job savedJob = jobRepository.save(job);
        return mapToResponse(savedJob);
    }

    @Override
    @Transactional
    public JobResponse updateJob(UserPrincipal currentUser, Long jobId, JobUpdateRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        // Ownership Check: employer must own the job
        if (!job.getEmployer().getId().equals(currentUser.getId())) {
            throw new UnauthorizedAccessException("You are not authorized to update this job posting");
        }

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setLocation(request.getLocation());
        job.setJobType(request.getJobType());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        if (request.getIsActive() != null) {
            job.setIsActive(request.getIsActive());
        }

        Job updatedJob = jobRepository.save(job);
        return mapToResponse(updatedJob);
    }

    @Override
    @Transactional
    public void deleteJob(UserPrincipal currentUser, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        // Ownership Check: employer must own the job
        if (!job.getEmployer().getId().equals(currentUser.getId())) {
            throw new UnauthorizedAccessException("You are not authorized to delete this job posting");
        }

        jobRepository.delete(job);
    }

    private JobResponse mapToResponse(Job job) {
        CompanyProfileResponse companyProfileResponse = companyProfileRepository.findByUserId(job.getEmployer().getId())
                .map(cp -> CompanyProfileResponse.builder()
                        .id(cp.getId())
                        .employerId(cp.getUser().getId())
                        .companyName(cp.getCompanyName())
                        .description(cp.getDescription())
                        .website(cp.getWebsite())
                        .location(cp.getLocation())
                        .build())
                .orElse(null);

        return JobResponse.builder()
                .id(job.getId())
                .employerId(job.getEmployer().getId())
                .employerName(job.getEmployer().getName())
                .companyProfile(companyProfileResponse)
                .title(job.getTitle())
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .location(job.getLocation())
                .jobType(job.getJobType())
                .experienceLevel(job.getExperienceLevel())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .postedDate(job.getPostedDate())
                .isActive(job.getIsActive())
                .build();
    }
}
