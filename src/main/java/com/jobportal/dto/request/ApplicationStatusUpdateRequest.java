package com.jobportal.dto.request;

import com.jobportal.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ApplicationStatusUpdateRequest {

    @NotNull(message = "Status is required (APPLIED, SHORTLISTED, REJECTED, HIRED)")
    private ApplicationStatus status;
}
