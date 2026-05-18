# gridlines 📝✨
**An aesthetic, AI-powered mock test engine for JEE & NEET aspirants.**

Forget the anxiety-inducing, outdated test portals from 2005. MockNest is a fully functional, 
front-end mock test application built to make competitive exam prep feel smooth, modern, and highly analytical. 

It combines a calming, organic student dashboard with a hyper-realistic NTA exam interface, 
topped off with a high-fashion "brutalist" analytics engine powered by Google Gemini.

## 🚀 Key Features

* 🔐 **Classroom Auth:** A custom authentication flow featuring Lottie animations and dynamic `localStorage` session management.
* 🏠 **Organic Dashboard:** A calming student workspace with floating parallax blobs,
  study notebooks, and custom motivation algorithms based on the user's target exam (JEE/NEET).
* ⏱️ **NTA-Style Exam Engine:** An exact replica of the official CBT (Computer Based Test) environment. Features include:
    * Dynamic question grids and color-coded review palettes.
    * Full keyboard shortcut support for rapid answering.
    * KaTeX integration for rendering complex mathematical equations.
* 🤖 **AI Editorial Analytics:** A stunning, brutalist-inspired post-exam dashboard. 
    * Features a fluid vertical accordion SPA layout.
    * Integrates the **Google Gemini API** to act as a logic engine, dynamically generating step-by-step
      mathematical proofs for any question the student got wrong.

## 🛠️ Tech Stack

This project is currently built entirely on the client-side to demonstrate advanced DOM manipulation and state management 
without relying on a heavy backend framework.

* **Core:** HTML5, CSS3, Vanilla JavaScript
* **Typography & UI:** Gravitas One, Inter, Poppins, CSS Grid/Flexbox
* **State Management:** Native Web `localStorage` API
* **Math Rendering:** KaTeX
* **AI Engine:** Google Gemini 2.5 Flash REST API

I built this because standard testing platforms are visually exhausting. Preparing for exams like JEE or NEET is hard enough; 
the UI shouldn't make it worse. The goal here was to fuse serious technical logic (mimicking the exact NTA testing array) with editorial, 
top-tier web design.
