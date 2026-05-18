# Learning-Deutsch — AI-powered German Learning Platform

A modern AI-driven platform for learning German (A1–C1), inspired by Duolingo / Babbel,
but smarter and more conversational. Users learn through live dialogue with an AI tutor,
real-life scenarios, gamified lessons, vocabulary spaced repetition, and speaking practice.

## Highlights

- **AI Chat Tutor** — corrects mistakes, explains grammar, adapts to your level
- **Scenario Dialogues** — shop, doctor, interview, university, apartment rental, dating, travel
- **Lessons (A1–C1)** — grammar, vocabulary, quizzes, AI-graded exercises
- **Vocabulary System** — flashcards, SRS, favorites, example sentences
- **Speaking Mode** — Speech-to-Text + Text-to-Speech with pronunciation feedback
- **Dashboard** — XP, streaks, level, progress charts, AI recommendations
- **Gamification** — leaderboard, badges, daily challenges, achievements

## Tech Stack

| Layer       | Tech                                                      |
|-------------|-----------------------------------------------------------|
| Frontend    | Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Zustand |
| Backend     | Java 17, Spring Boot 3, Spring Security, JWT, WebSocket   |
| Database    | PostgreSQL 16                                             |
| Cache       | Redis 7                                                   |
| AI          | OpenAI API (GPT)                                          |
| Container   | Docker + docker-compose                                   |

## Project Layout

```
Learning-Deutsch/
├── frontend/          Next.js 14 app (App Router, Tailwind, Framer Motion)
├── backend/           Spring Boot 3 REST API + JWT + WebSocket
├── docker-compose.yml Postgres + Redis + backend + frontend
└── README.md
```

## Quick Start (Dev)

```bash
# 1. Set OpenAI key (optional — without it, the AI uses a local mock)
export OPENAI_API_KEY=sk-...

# 2. Start everything with Docker
docker compose up --build

# Frontend → http://localhost:3000
# Backend  → http://localhost:8080
# Postgres → localhost:5432
# Redis    → localhost:6379
```

### Frontend only

```bash
cd frontend
npm install
npm run dev
```

### Backend only

```bash
cd backend
./mvnw spring-boot:run
```

## Pages

- `/` — Landing
- `/login`, `/register` — Auth
- `/dashboard` — Stats, streak, XP, AI recommendations
- `/chat` — AI conversation (free chat + scenarios)
- `/lessons` — A1–C1 lesson list + lesson player
- `/vocabulary` — Flashcards + SRS
- `/speaking` — Voice practice
- `/progress` — Charts, weak spots
- `/settings` — Profile, theme, language

## Design

Glassmorphism + dark/light themes, blue→purple neon gradients, smooth Framer Motion
transitions, fully responsive.

## License

MIT
