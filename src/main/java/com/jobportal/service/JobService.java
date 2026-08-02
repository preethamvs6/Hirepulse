package com.jobportal.service;

import com.jobportal.dto.request.JobCreateRequest;
import com.jobportal.dto.request.JobUpdateRequest;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.PageResponse;
import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobType;
import com.jobportal.security.UserPrincipal;
import org.springframework.data.domain.Pageable;

public interface JobService {
    PageResponse<JobResponse> getAllJobs(
            String location,
            JobType jobType,
            ExperienceLevel experienceLevel,
            String keyword,
            Pageable pageable
    );

    JobResponse getJobById(Long id);

    JobResponse createJob(UserPrincipal currentUser, JobCreateRequest request);

    JobResponse updateJob(UserPrincipal currentUser, Long jobId, JobUpdateRequest request);

    void deleteJob(UserPrincipal currentUser, Long jobId);
}
