package com.jobportal.dto.response;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobResponse {
    private Long id;
    private Long employerId;
    private String employerName;
    private CompanyProfileResponse companyProfile;
    private String title;
    private String description;
    private String requirements;
    private String location;
    private JobType jobType;
    private ExperienceLevel experienceLevel;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private LocalDateTime postedDate;
    private Boolean isActive;
}
