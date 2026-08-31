package com.phoenix.compiler.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExecuteRequest {

    @NotBlank(message = "Language is required (e.g., java, python, cpp, javascript)")
    private String language;

    @NotBlank(message = "Source code cannot be empty")
    private String code;

    private String stdin;

    @Builder.Default
    private Long timeoutMs = 5000L;
}
