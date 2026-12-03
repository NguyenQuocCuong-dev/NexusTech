package com.nexustech.dto.request;

import com.nexustech.enums.RoleStatusEnum;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateRoleDTO(
        @NotBlank(message = "Role name is required")
        @Size(max = 150, message = "Role name must not exceed 150 characters")
        String name,

        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description,

        Boolean systemProtected,

        RoleStatusEnum status) {
}
