# 🏋️ FormLab

FormLab is a full-stack fitness platform for learning proper exercise form through interactive 3D animations, planning workouts, and tracking progress with AI-powered recommendations.

---

## Features

- Browse exercises by body part, equipment, and difficulty
- Play 3D animations for each exercise
- Build workouts, run live sessions, and log every set
- Track goals and progress with charts
- AI recommendations powered by Google Gemini

---

## Tech Stack

- **Backend:** Spring Boot, JPA (Hibernate), Spring Security (JWT), Redis, Kafka
- **AI service:** Spring Boot, Google Gemini
- **Frontend:** React, TypeScript, React Three Fiber (Three.js), Tailwind
- **Database:** PostgreSQL (Supabase migrations)
- **3D:** Blender (model prep), Mixamo (animation sources)

---

## 🎮 3D System

Each exercise references an animation `.glb` file, and equipment is loaded as a separate model. Animations are prepared in Blender and played dynamically in the frontend based on backend data.

---

## 🎬 Preview

### Home Page
![Home](./screenshots/HomePage.gif)

### Exercises Page
![Exercises](./screenshots/ExercisesPage.gif)

### 3D Exercise Animations
![Bench Press](./screenshots/BenchPress.gif)
![Push-Up](./screenshots/PushUp.gif)
![Bulgarian Split Squat](./screenshots/BulgarianSplitSquat.gif)

---

## ⚡ Event-Driven Flow

Finishing a workout publishes an event through a transactional outbox to Kafka. The AI service consumes it and clears its cached analysis for those exercises, so the next insights reflect the latest session.

### 1. Create a workout
![Create Workout](./screenshots/CreateWorkout.gif)

### 2. Log your sets
![Live Workout](./screenshots/LiveWorkout.gif)

### 3. Progress updates
![Progress Update](./screenshots/ProgressUpdate.gif)

### 4. Ask the AI coach
![AI Coach](./screenshots/AICoach.gif)

---

## ⚙️ Run the Project

```bash
cp .env.example .env        # fill in DB, JWT_SECRET, GEMINI_API_KEY
docker compose up --build
```

Frontend: http://localhost:5173 · Backend: http://localhost:8080 · AI service: http://localhost:8090

Or run the frontend on its own:

```bash
cd frontend
npm install
npm run dev
```
