FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/mergebase.jar app.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=60","-jar","app.jar"]
