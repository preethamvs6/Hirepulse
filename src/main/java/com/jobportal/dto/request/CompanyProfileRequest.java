package com.jobportal.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CompanyProfileRequest {

    @NotBlank(message = "Company name is required")
    private String companyName;

    private String description;

    private String website;

    private String location;
}
