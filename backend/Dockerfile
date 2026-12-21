# Stage 1: Build Spring Boot JAR
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests

# Stage 2: Minimal runtime image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S ecopoints && adduser -S ecopoints -G ecopoints
COPY --from=build /app/target/*.jar app.jar
RUN mkdir -p /app/data && chown -R ecopoints:ecopoints /app
USER ecopoints
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
