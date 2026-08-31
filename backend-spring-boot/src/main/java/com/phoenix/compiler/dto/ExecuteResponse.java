package com.phoenix.compiler.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExecuteResponse {

    private String output;
    private String error;
    private String executionTime;
    private String memoryUsed;
    private String status; // SUCCESS, ERROR, TIMEOUT, MEMORY_LIMIT_EXCEEDED
    private Integer exitCode;

    public static ExecuteResponse success(String stdout, long durationMs, String memory) {
        return ExecuteResponse.builder()
                .output(stdout != null ? stdout : "")
                .error("")
                .executionTime(durationMs + "ms")
                .memoryUsed(memory != null ? memory : "14.2 MB")
                .status("SUCCESS")
                .exitCode(0)
                .build();
    }

    public static ExecuteResponse error(String stderr, long durationMs, String status, int exitCode) {
        return ExecuteResponse.builder()
                .output("")
                .error(stderr != null ? stderr : "Execution failed")
                .executionTime(durationMs + "ms")
                .status(status != null ? status : "ERROR")
                .exitCode(exitCode)
                .build();
    }

    public static ExecuteResponse timeout(long durationMs) {
        return ExecuteResponse.builder()
                .output("")
                .error("Time Limit Exceeded: Process terminated after 5.0 seconds.")
                .executionTime(durationMs + "ms")
                .status("TIMEOUT")
                .exitCode(124)
                .build();
    }
}
