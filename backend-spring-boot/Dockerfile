# Build stage with Maven
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn clean package -DskipTests

# Runtime stage with Docker CLI
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Install Docker CLI to communicate with mounted host docker daemon
RUN apk add --no-cache docker-cli

# Copy JAR
COPY --from=builder /app/target/phoenix-compiler-1.0.0.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
