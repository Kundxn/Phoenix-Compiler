package com.phoenix.compiler;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PhoenixCompilerApplication {

    public static void main(String[] args) {
        SpringApplication.run(PhoenixCompilerApplication.class, args);
        System.out.println("🔥 Phoenix Compiler Engine ready on port 8080");
    }
}
