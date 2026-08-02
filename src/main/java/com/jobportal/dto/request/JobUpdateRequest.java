package com.jobportal.dto.request;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.JobType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class JobUpdateRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    private String requirements;

    @NotBlank(message = "Location is required")
    private String location;

    @NotNull(message = "Job type is required")
    private JobType jobType;

    @NotNull(message = "Experience level is required")
    private ExperienceLevel experienceLevel;

    @Min(value = 0, message = "Minimum salary cannot be negative")
    private BigDecimal salaryMin;

    @Min(value = 0, message = "Maximum salary cannot be negative")
    private BigDecimal salaryMax;

    private Boolean isActive;
}
