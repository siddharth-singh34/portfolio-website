export type Project = {
  id: string;
  title: string;
  kind: string;
  status: "Completed" | "In development";
  description: string;
  tags: string[];
  repository?: string;
  sample?: string;
  demo?: { href: string; label: string };
  image?: { src: string; alt: string };
};

export const projects: Project[] = [
  {
    id: "game-library",
    title: "Game Library",
    kind: "Personal project",
    status: "In development",
    description: "Turn Pokémon save files into a playable history you can browse. Import a save to inspect your party and PC boxes, compare team checkpoints, and revisit Hall of Fame records. The Pokémon journal is live, with other platforms planned.",
    tags: ["JavaScript", "Web Crypto", "Cloudflare Workers", "D1"],
    repository: "https://github.com/siddharth-singh34/game-library",
    sample: "/projects/game-library/demo",
    demo: { href: "https://game-library.siddharth-singh341710.workers.dev/", label: "Live site · owner sign-in" },
    image: { src: "/projects/game-library.webp", alt: "Game Library dashboard showing the Nintendo 3DS Pokémon collection" },
  },
  {
    id: "football-analytics-platform",
    title: "Football Analytics Platform",
    kind: "Personal project",
    status: "In development",
    description: "Explore football data through player comparisons, configurable ranking views, and scouting workflows. A Cloudflare Worker serves the API, backed by PostgreSQL on Supabase. The interface shows where source data is missing.",
    tags: ["React", "TypeScript", "Recharts", "Supabase", "PostgreSQL"],
    repository: "https://github.com/siddharth-singh34/football-analytical-platform",
    demo: { href: "https://football-analytical-platform.siddharth-singh341710.workers.dev/", label: "Live site" },
    image: { src: "/projects/football-analytics.webp", alt: "Football Analytics player comparison page with player selectors and season statistics" },
  },
  {
    id: "smart-transport-advisor",
    title: "Smart Public Transport Advisor",
    kind: "HKU COMP1110 team project",
    status: "Completed",
    description: "Compare Hong Kong MTR and bus journeys by time, fare, or transfers. The planner uses A* with a geographic heuristic and shows ranked routes with segment breakdowns in a CLI and interactive map.",
    tags: ["Python", "A* Search", "Graphs", "PyQt6"],
    repository: "https://github.com/rohanasrani3/COMP1110-Smart-Public-Transport-Advisor-GroupG-02-",
  },
  {
    id: "terminus-game",
    title: "Terminus",
    kind: "HKU ENGG1340 / COMP2113 team project",
    status: "Completed",
    description: "Explore HKU through a Unix-style shell and challenge rival students in turn-based coding duels. The C++ RPG includes four difficulty modes, save and load, and an animated ASCII interface. I contributed to the game context implementation.",
    tags: ["C++", "Data Structures", "Game Development"],
    repository: "https://github.com/ashutoshjalan23/HKU-Terminus-COMP2113-Group-project",
    demo: { href: "https://github.com/user-attachments/assets/c135f41a-8e29-47ec-aad7-24c5144872e0", label: "Watch gameplay" },
  },
  {
    id: "game-of-life",
    title: "Conway's Game of Life",
    kind: "Java project",
    status: "Completed",
    description: "Explore how cellular automata evolve when the grid wraps around a circular board.",
    tags: ["Java", "Algorithms", "Simulation"],
  },
  {
    id: "boolean-evaluator",
    title: "Boolean Expression Evaluator",
    kind: "Java project",
    status: "Completed",
    description: "Parse and evaluate Boolean expressions in Java and generate complete truth tables.",
    tags: ["Java", "Parsing", "Boolean Logic"],
  },
  {
    id: "aston-villa-league-analysis",
    title: "Aston Villa League Analysis",
    kind: "ISC Mathematics project · 2024",
    status: "Completed",
    description: "Built a multiple regression model to examine how points, goal difference, and wins related to Aston Villa’s final league position across five seasons from 2019 to 2024.",
    tags: ["Regression", "Data Analysis"],
  },
];
