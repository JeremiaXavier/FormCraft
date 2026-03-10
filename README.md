<div align="center">
  <img src="https://raw.githubusercontent.com/JeremiaXavier/FormCraft/main/src/main/resources/static/favicon.ico" width="80" alt="FormCraft Logo">
  <h1>⚡ FormCraft</h1>
  <p><strong>A minimal, blazing fast form builder built with Spring Boot and React.</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=java&logoColor=white" alt="Java 21" />
    <img src="https://img.shields.io/badge/Spring_Boot-3.4.3-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white" alt="Spring Boot" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  </p>
</div>

<hr>

## ✨ Features

- **No Build Step Frontend**: Powered by React via CDN. Fast, clean, and ridiculously simple to deploy.
- **8 Input Types**: Text, Textarea, Number, Email, Date, Dropdown, Radio, and Checkbox.
- **Beautiful UI**: Modern dark glassmorphism theme with smooth interactions.
- **Instant Sharing**: Generate public links for forms; respondents don't need accounts to fill them.
- **Real-Time Dashboard**: See your forms and track respondent data through a gorgeous interface.
- **JWT Authentication**: Secure stateless user sessions.

## 🚀 Quick Start

### Prerequisites
- JDK 21+
- MySQL Server

### 1. Database Setup
Ensure MySQL is running. The application will automatically create the database `form_builder_db` (and all necessary tables) upon startup.

### 2. Configure Credentials
Update `src/main/resources/application.properties` with your database info (if not using `root`/`root`):
```properties
spring.datasource.username=root
spring.datasource.password=root
```

### 3. Run the App
```bash
./mvnw spring-boot:run
```
The app will be live at `http://localhost:8080`.

## 📦 Deploying to Render

This project includes a multi-stage `Dockerfile` making it trivial to deploy on platforms like Render.com:

1. Connect this repo to Render.
2. Render will automatically detect the Dockerfile.
3. Supply the following Environment Variables in your Render Dashboard:
   - `SPRING_DATASOURCE_URL` (Make sure to append `?createDatabaseIfNotExist=true`)
   - `SPRING_DATASOURCE_USERNAME`
   - `SPRING_DATASOURCE_PASSWORD`
   - `JWT_SECRET` (A long random string)
   - `PORT=8080` (Standard)

## 🏗️ Project Architecture

**Backend:**
- **Language/Framework**: Java 21 / Spring Boot 3.4
- **Security**: Spring Security + JJWT 0.12.x
- **Persistence**: Spring Data JPA / Hibernate
- **Database**: MySQL

**Frontend:**
- **Library**: React 18, ReactDOM, and Babel Standalone (loaded via CDN)
- **Styling**: Vanilla CSS with a customized Design System
- **Routing**: Custom Hash-based router (`app.js`)
- **HTTP Client**: Axios with global interceptors
