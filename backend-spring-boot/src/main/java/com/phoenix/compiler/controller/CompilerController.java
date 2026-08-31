package com.phoenix.compiler.controller;

import com.phoenix.compiler.dto.ExecuteRequest;
import com.phoenix.compiler.dto.ExecuteResponse;
import com.phoenix.compiler.service.DockerExecutionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CompilerController {

    private final DockerExecutionService executionService;

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "Phoenix Compiler Engine",
                "limits", Map.of(
                        "memory", "128MB",
                        "cpu", "0.5 cores",
                        "timeout", "5000ms",
                        "network", "DISABLED"
                )
        ));
    }

    @PostMapping("/execute")
    public ResponseEntity<ExecuteResponse> executeCode(@Valid @RequestBody ExecuteRequest request) {
        log.info("Processing execution request for language: {}", request.getLanguage());
        ExecuteResponse response = executionService.execute(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/compile")
    public ResponseEntity<ExecuteResponse> compileCode(@Valid @RequestBody ExecuteRequest request) {
        return executeCode(request);
    }
}
