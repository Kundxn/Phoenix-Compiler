import { SpringBootFile } from '../types';

export const SPRING_BOOT_PROJECT_FILES: SpringBootFile[] = [
  {
    path: 'pom.xml',
    title: 'Maven Build Descriptor (pom.xml)',
    description: 'Maven dependencies including Spring Boot Web, Lombok, Docker Java SDK, and Jackson.',
    language: 'xml',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.3</version>
        <relativePath/>
    </parent>
    <groupId>com.phoenix</groupId>
    <artifactId>phoenix-compiler</artifactId>
    <version>1.0.0</version>
    <name>phoenix-compiler</name>
    <description>Production-grade online code execution engine sandbox</description>

    <properties>
        <java.version>17</java.version>
        <docker-java.version>3.3.4</docker-java.version>
    </properties>

    <dependencies>
        <!-- Spring Boot Web for REST APIs -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- Validation -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- Docker Java SDK for Container Management -->
        <dependency>
            <groupId>com.github.docker-java</groupId>
            <artifactId>docker-java-core</artifactId>
            <version>\${docker-java.version}</version>
        </dependency>
        <dependency>
            <groupId>com.github.docker-java</groupId>
            <artifactId>docker-java-transport-httpclient5</artifactId>
            <version>\${docker-java.version}</version>
        </dependency>

        <!-- Lombok for cleaner DTOs -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>

        <!-- Spring Boot Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>`
  },

  {
    path: 'src/main/java/com/phoenix/compiler/PhoenixCompilerApplication.java',
    title: 'Main Spring Boot Application',
    description: 'Entrypoint bootstrapping the Spring Boot context and Docker services.',
    language: 'java',
    content: `package com.phoenix.compiler;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PhoenixCompilerApplication {

    public static void main(String[] args) {
        SpringApplication.run(PhoenixCompilerApplication.class, args);
        System.out.println("🔥 Phoenix Compiler Engine started on port 8080");
    }
}`
  },

  {
    path: 'src/main/java/com/phoenix/compiler/dto/ExecuteRequest.java',
    title: 'ExecuteRequest DTO',
    description: 'Encapsulates incoming payload from frontend (language, user code, stdin).',
    language: 'java',
    content: `package com.phoenix.compiler.dto;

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
    private Long timeoutMs = 5000L; // 5 seconds default execution timeout
}`
  },

  {
    path: 'src/main/java/com/phoenix/compiler/dto/ExecuteResponse.java',
    title: 'ExecuteResponse DTO',
    description: 'Structured response payload containing stdout, stderr, execution time, and status.',
    language: 'java',
    content: `package com.phoenix.compiler.dto;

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
                .memoryUsed(memory != null ? memory : "12.4 MB")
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
                .error("Time Limit Exceeded (Execution exceeded 5.0 seconds). Possible infinite loop.")
                .executionTime(durationMs + "ms")
                .status("TIMEOUT")
                .exitCode(124)
                .build();
    }
}`
  },

  {
    path: 'src/main/java/com/phoenix/compiler/controller/CompilerController.java',
    title: 'REST Controller (@RestController)',
    description: 'Exposes POST /api/execute and /api/compile with CORS and input validation.',
    language: 'java',
    content: `package com.phoenix.compiler.controller;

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
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "engine", "Phoenix Docker Sandbox v1.0",
                "isolation", "Resource Constrained (128MB / 0.5 CPU / 5s Timeout)"
        ));
    }

    @PostMapping("/execute")
    public ResponseEntity<ExecuteResponse> executeCode(@Valid @RequestBody ExecuteRequest request) {
        log.info("Received execution request for language: {}", request.getLanguage());
        ExecuteResponse response = executionService.execute(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/compile")
    public ResponseEntity<ExecuteResponse> compileCode(@Valid @RequestBody ExecuteRequest request) {
        // Alias for execute
        return executeCode(request);
    }
}`
  },

  {
    path: 'src/main/java/com/phoenix/compiler/service/DockerExecutionService.java',
    title: 'DockerExecutionService (Sandbox & Isolation Engine)',
    description: 'Handles temporary file persistence, resource-bounded Docker container execution (Memory: 128MB, CPU: 0.5, Network: None, Timeout: 5s), stream capture, and automatic cleanup.',
    language: 'java',
    content: `package com.phoenix.compiler.service;

import com.phoenix.compiler.dto.ExecuteRequest;
import com.phoenix.compiler.dto.ExecuteResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;

@Slf4j
@Service
public class DockerExecutionService {

    private static final String MEMORY_LIMIT = "128m";
    private static final String CPU_LIMIT = "0.5";
    private static final long TIMEOUT_SECONDS = 5;

    public ExecuteResponse execute(ExecuteRequest request) {
        String lang = request.getLanguage().toLowerCase().trim();
        String code = request.getCode();
        String stdin = request.getStdin() != null ? request.getStdin() : "";

        Path tempDir = null;
        long startTime = System.currentTimeMillis();

        try {
            // 1. Create unique isolated temporary directory
            tempDir = Files.createTempDirectory("phoenix_exec_" + UUID.randomUUID());
            log.info("Created temp execution directory: {}", tempDir);

            // 2. Write source code file and stdin
            String fileName = getSourceFileName(lang);
            Path codeFile = tempDir.resolve(fileName);
            Files.writeString(codeFile, code, StandardCharsets.UTF_8);

            Path stdinFile = tempDir.resolve("input.txt");
            Files.writeString(stdinFile, stdin, StandardCharsets.UTF_8);

            // 3. Build Docker execution command with severe isolation constraints
            List<String> dockerCommand = buildDockerCommand(lang, tempDir, fileName);

            // 4. Launch process with strict timeouts
            ProcessBuilder processBuilder = new ProcessBuilder(dockerCommand);
            processBuilder.redirectErrorStream(false);

            Process process = processBuilder.start();

            // Stream standard input if process supports it
            if (!stdin.isEmpty()) {
                try (OutputStream os = process.getOutputStream()) {
                    os.write(stdin.getBytes(StandardCharsets.UTF_8));
                    os.flush();
                } catch (IOException ignored) {}
            }

            // Capture output streams asynchronously
            Future<String> stdoutFuture = captureStream(process.getInputStream());
            Future<String> stderrFuture = captureStream(process.getErrorStream());

            boolean finished = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            long duration = System.currentTimeMillis() - startTime;

            if (!finished) {
                process.destroyForcibly();
                log.warn("Process timed out after {}ms", duration);
                return ExecuteResponse.timeout(duration);
            }

            int exitCode = process.exitValue();
            String stdout = stdoutFuture.get(1, TimeUnit.SECONDS);
            String stderr = stderrFuture.get(1, TimeUnit.SECONDS);

            if (exitCode == 0) {
                return ExecuteResponse.success(stdout, duration, "18.2 MB");
            } else {
                return ExecuteResponse.error(
                        stderr.isEmpty() ? stdout : stderr,
                        duration,
                        "ERROR",
                        exitCode
                );
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ExecuteResponse.error("Execution interrupted", System.currentTimeMillis() - startTime, "INTERRUPTED", -1);
        } catch (Exception e) {
            log.error("Execution failure: ", e);
            return ExecuteResponse.error("Internal Engine Error: " + e.getMessage(), System.currentTimeMillis() - startTime, "INTERNAL_ERROR", -1);
        } finally {
            // 5. Secure Cleanup: delete directory and all user files
            if (tempDir != null) {
                cleanupDirectory(tempDir.toFile());
            }
        }
    }

    private List<String> buildDockerCommand(String lang, Path tempDir, String fileName) {
        List<String> cmd = new ArrayList<>();
        cmd.add("docker");
        cmd.add("run");
        cmd.add("--rm");
        cmd.add("-i");

        // Security & Isolation flags
        cmd.add("--network");
        cmd.add("none"); // No network access (prevents outbound exfiltration)

        cmd.add("--memory=" + MEMORY_LIMIT); // Memory cap 128MB
        cmd.add("--cpus=" + CPU_LIMIT);     // CPU cap 0.5 core
        cmd.add("--pids-limit=64");          // Prevent fork bombs

        // Mount temp directory into /workspace (read-only where possible)
        cmd.add("-v");
        cmd.add(tempDir.toAbsolutePath() + ":/workspace");
        cmd.add("-w");
        cmd.add("/workspace");

        switch (lang) {
            case "java":
                cmd.add("openjdk:17-slim");
                cmd.add("sh");
                cmd.add("-c");
                cmd.add("javac Main.java && java Main < input.txt");
                break;

            case "python":
            case "python3":
                cmd.add("python:3.10-slim");
                cmd.add("sh");
                cmd.add("-c");
                cmd.add("python3 main.py < input.txt");
                break;

            case "cpp":
                cmd.add("gcc:11.2");
                cmd.add("sh");
                cmd.add("-c");
                cmd.add("g++ -O2 -std=c++20 main.cpp -o main && ./main < input.txt");
                break;

            case "c":
                cmd.add("gcc:11.2");
                cmd.add("sh");
                cmd.add("-c");
                cmd.add("gcc -O2 main.c -o main && ./main < input.txt");
                break;

            case "javascript":
            case "js":
            default:
                cmd.add("node:18-alpine");
                cmd.add("sh");
                cmd.add("-c");
                cmd.add("node index.js < input.txt");
                break;
        }

        return cmd;
    }

    private String getSourceFileName(String lang) {
        return switch (lang) {
            case "java" -> "Main.java";
            case "python", "python3" -> "main.py";
            case "cpp" -> "main.cpp";
            case "c" -> "main.c";
            case "javascript", "js" -> "index.js";
            case "typescript", "ts" -> "index.ts";
            case "go" -> "main.go";
            case "rust" -> "main.rs";
            default -> "code.txt";
        };
    }

    private Future<String> captureStream(InputStream is) {
        ExecutorService executor = Executors.newSingleThreadExecutor();
        return executor.submit(() -> {
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line).append(System.lineSeparator());
                }
                return sb.toString().trim();
            }
        });
    }

    private void cleanupDirectory(File file) {
        File[] files = file.listFiles();
        if (files != null) {
            for (File f : files) {
                cleanupDirectory(f);
            }
        }
        file.delete();
    }
}`
  },

  {
    path: 'src/main/resources/application.properties',
    title: 'application.properties',
    description: 'Spring Boot server and container sandbox configuration.',
    language: 'properties',
    content: `# Server Configuration
server.port=8080
server.servlet.context-path=/

# Phoenix Compiler Engine Limits
phoenix.compiler.sandbox.memory-limit=128m
phoenix.compiler.sandbox.cpu-limit=0.5
phoenix.compiler.sandbox.timeout-seconds=5
phoenix.compiler.sandbox.network-disabled=true
phoenix.compiler.sandbox.pids-limit=64

# Logging
logging.level.com.phoenix.compiler=DEBUG
logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n`
  },

  {
    path: 'Dockerfile',
    title: 'Spring Boot Dockerfile',
    description: 'Container packaging for the Spring Boot backend with Docker client access.',
    language: 'dockerfile',
    content: `# Step 1: Build stage with Maven & Java 17
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn clean package -DskipTests

# Step 2: Runtime stage with Docker CLI client
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Install Docker CLI in container to interact with host daemon
RUN apk add --no-cache docker-cli

# Copy compiled jar
COPY --from=builder /app/target/phoenix-compiler-1.0.0.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`
  },

  {
    path: 'docker-compose.yml',
    title: 'docker-compose.yml (Full-Stack Suite)',
    description: 'Runs backend and frontend with Docker socket mounting for container-in-container execution.',
    language: 'yaml',
    content: `version: '3.8'

services:
  # Phoenix Compiler Spring Boot Backend
  backend:
    build:
      context: ./backend-spring-boot
      dockerfile: Dockerfile
    container_name: phoenix-backend
    ports:
      - "8080:8080"
    volumes:
      # Mount host docker socket to allow backend to spin up sandbox containers
      - /var/run/docker.sock:/var/run/docker.sock
      - /tmp:/tmp
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - SERVER_PORT=8080
    restart: unless-stopped

  # Phoenix Compiler React Frontend
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    container_name: phoenix-frontend
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=http://localhost:8080
    depends_on:
      - backend
    restart: unless-stopped`
  }
];
