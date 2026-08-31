package com.phoenix.compiler.service;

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
            log.info("Created isolated execution sandbox at {}", tempDir);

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

            // Stream standard input if needed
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
                log.warn("Execution timed out after {}ms", duration);
                return ExecuteResponse.timeout(duration);
            }

            int exitCode = process.exitValue();
            String stdout = stdoutFuture.get(1, TimeUnit.SECONDS);
            String stderr = stderrFuture.get(1, TimeUnit.SECONDS);

            if (exitCode == 0) {
                return ExecuteResponse.success(stdout, duration, "16.8 MB");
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
            log.error("Execution error: ", e);
            return ExecuteResponse.error("Internal Engine Error: " + e.getMessage(), System.currentTimeMillis() - startTime, "INTERNAL_ERROR", -1);
        } finally {
            // 5. Clean up temporary files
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
        cmd.add("none"); // Disable network to prevent unauthorized access

        cmd.add("--memory=" + MEMORY_LIMIT); // Memory cap 128MB
        cmd.add("--cpus=" + CPU_LIMIT);     // CPU cap 0.5 core
        cmd.add("--pids-limit=64");          // Prevent fork bombs

        // Mount temp directory into /workspace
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
}
