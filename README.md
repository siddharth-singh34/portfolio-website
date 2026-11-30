# Siddharth Singh | Portfolio

I study Computer Science at the University of Hong Kong. This portfolio brings together the software I build, the ideas I write about, and my work outside the classroom, from coaching basketball and volleyball to volunteering in rural communities across India.

[Visit my portfolio](https://portfolio-website.siddharth-singh341710.workers.dev/)

## Selected projects

- **Smart Public Transport Advisor** models Hong Kong’s MTR and bus routes as a graph. Pick two stops and compare journeys by travel time, fare, or number of transfers. Built with Python, A* search, and PyQt6 as part of an HKU team project. [Project repository](https://github.com/rohanasrani3/COMP1110-Smart-Public-Transport-Advisor-GroupG-02-)
- **Terminus** turns the HKU campus into a text-based RPG. Players explore through a Unix-style shell and face rival students in turn-based coding duels. I worked on the game context implementation for this C++ group project. [Project repository](https://github.com/ashutoshjalan23/HKU-Terminus-COMP2113-Group-project)
- **Java projects** include a version of Conway’s Game of Life with a circular board and a Boolean expression evaluator that generates truth tables. [Portfolio project entries](portfolio_website/app/projects/page.tsx)

## Inside the site

The portfolio includes my education, technical skills, volunteering, blog, and contact page. The interface uses Next.js, React, TypeScript, and Tailwind CSS. A separate Python API built with FastAPI and SQLite handles sign-in and blog publishing.

## Run locally

From the repository root, start the frontend with Node.js 20.9 or later.

```sh
cd portfolio_website
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) to explore the portfolio.

To work on the API locally, follow the [backend setup instructions](backend/README.md). Set `NEXT_PUBLIC_API_URL=http://localhost:8000` in `portfolio_website/.env.local` and restart the frontend. The local API exposes its [interactive documentation](http://localhost:8000/docs).
