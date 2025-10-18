# Assignment 2 – Court Room + Generator
Student: Jozsef Balint  |  ID: S22464777

## Requirements
Node.js 18+ and npm

## Install and initialize
npm install
npx prisma migrate dev -n init
npx prisma generate
npm run dev

## Open (local)
http://localhost:3000/court-room

## Environment
Create a .env file in the project root with:
DATABASE_URL="file:./dev.db"

## Key routes
/court-room       – main scenario (timer, tasks, interrupts, fines, generator)
/outputs          – list of saved widgets (open, copy link, delete)
POST   /api/outputs           – save { scenario, content }
GET    /api/outputs           – list all
GET    /api/outputs/      – get one
PUT    /api/outputs/     – update content
DELETE /api/outputs/     – delete
GET    /api/pages/       – serve saved widget as standalone HTML
add ?download=1 to force download

## Docker (optional, included for rubric)
docker build -t court-room .
docker run --name court-room -p 3000:3000 court-room

## Cloud deployment
Render (Web Service) URL:
https://court-room-assignment.onrender.com/court-room

## Instrumentation and evidence
- On-screen counters in Court Room page: Interrupts, URGENT, Court fines.
- Lighthouse: see evidence/lighthouse/ (summary HTML or screenshot).
- JMeter: test plan and results in evidence/jmeter/ (JMX + screenshot of green 200s)

## Notes for markers
- Interrupts every ~20–30 seconds; only task-related messages escalate.
- URGENT at 2 minutes after first task warning; Court fine at 4 minutes.
- Generator outputs a standalone HTML (inline JS + CSS).
- Save button writes to SQLite via Prisma; items visible at /outputs.
