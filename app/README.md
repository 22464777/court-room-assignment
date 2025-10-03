# LTU Assignment 1 – Web Application (Next.js)

**Student:** Jozsef Balint  
**Student Number:** S22464777  
**Date:** 20/08/2025  

---

## 📖 Project Overview
This project is a Next.js web application designed to generate **HTML5 + JavaScript code with inline CSS**.  
The generated code can be copied, downloaded, or previewed, and when saved as `Hello.html`, it will run independently in a browser.

It is intended to be deployed on the **MOODLE LMS**, using only standard HTML5 features.

---

## ✨ Features
- **Pages:**
  - Home (Tabs Builder)
  - Pre-lab Questions
  - Escape Room
  - Coding Races
  - About (with video demo)
- **Header:** Title, Student Number, Dark/Light Mode toggle, Hamburger menu with CSS transform.
- **Footer:** Name, Student Number, Date.
- **Dark/Light Themes:** Persists using `localStorage`.
- **Navigation:** Last visited page remembered using `localStorage`.
- **Tabs Builder:**
  - Up to 15 editable tabs.
  - Add/remove tabs.
  - Save steps per category (Tabs, Pre-lab, Escape Room, Coding Races).
  - Output as copyable standalone HTML (inline CSS + JS).
- **Accessibility:**
  - Semantic landmarks (header, nav, main, footer).
  - WAI-ARIA compliant tabs.
  - Keyboard navigation (Arrow Left/Right).
  - High-contrast themes.

# Assignment 2 — Court Room + Generator

## Run
npm install
npx prisma migrate dev -n init
npm run dev
Open: http://localhost:3000

## Key pages
- Court Room: /court-room
- Saved Outputs (UI): /outputs
- API: GET/POST /api/outputs, GET/PUT/DELETE /api/outputs/[id]
- Dynamic page (Lambda): /api/pages/<id>  (add ?download=1 to download)

## Notes
- Interrupts every 20–30s; task-only messages escalate (alt/input/login).
- URGENT at 2 minutes, Court modal at 4 minutes.
- Generator produces standalone HTML (inline JS). Copy, Save, and Download supported.
