FROM gradle:8.7-jdk21-alpine AS build
WORKDIR /app

COPY build.gradle.kts ./
COPY gradle/ gradle/
RUN gradle -q dependencies --configuration compileClasspath

COPY src ./src
RUN gradle -q clean bootJar -x test

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]