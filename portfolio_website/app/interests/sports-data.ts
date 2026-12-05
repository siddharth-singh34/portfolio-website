type Credit = { file: string; author: string; license: "by/3.0" | "by-sa/2.0" | "by-sa/3.0" | "by-sa/4.0" | "publicdomain/mark/1.0" };

export type Subject = {
  name: string;
  label: string;
  subtitle: string;
  highlights: string[];
  source: string;
  artwork: string;
  credit?: Credit;
  photo?: { alt: string; width: number; height: number; position?: string };
  story?: { heading: string; text: string };
  emblem?: { artwork: string; alt: string; width: number; height: number; credit: Credit };
  identitySource?: string;
};

type Sport = {
  id: "football" | "basketball" | "ufc" | "formula-1";
  name: string;
  heading: string;
  description: string;
  team?: Subject;
  athletes: Subject[];
};

export type SportId = Sport["id"];

export const sports: Sport[] = [
  {
    id: "football",
    name: "Football",
    heading: "Under the floodlights",
    description: "Manchester City, Kevin De Bruyne and Lionel Messi.",
    team: {
      name: "Manchester City", label: "Favourite club", subtitle: "Manchester, England",
      artwork: "etihad.webp",
      credit: { file: "Etihad Stadium in Manchester.jpg", author: "Sarmad Yaseen", license: "by-sa/4.0" },
      emblem: {
        artwork: "city-mark", alt: "Manchester City’s historic crest on an Etihad aircraft", width: 300, height: 300,
        credit: { file: "Etihad A330 Man City engine.jpg", author: "Reubentg", license: "by-sa/3.0" },
      },
      highlights: ["Won the Premier League, FA Cup and UEFA Champions League in the 2022–23 season.", "Won four straight Premier League titles from 2020–21 to 2023–24."],
      source: "https://www.mancity.com/club/honours/team",
      identitySource: "https://www.mancity.com/",
    },
    athletes: [
      {
        name: "Kevin De Bruyne", label: "Favourite player", subtitle: "KDB · Belgian",
        artwork: "de-bruyne-trophy.webp",
        photo: {
          alt: "Kevin De Bruyne lifts the Champions League trophy in his Manchester City kit.",
          width: 2400, height: 1600, position: "35% center",
        },
        story: {
          heading: "Why De Bruyne became my favourite",
          text: "Around 2016, Sergio Agüero was my favourite City player. Then I started watching Kevin De Bruyne, and something changed for me. I loved the way he could split a defence with one pass and make it look so calm and effortless. I admired his character on and off the pitch, too. To me, he’s the best example of what it looks like to keep going after rejection.",
        },
        highlights: ["Won six Premier League titles with Manchester City.", "Helped City win its first Champions League title as part of the 2022–23 treble.", "Named PFA Players’ Player of the Year in 2019–20 and 2020–21."],
        source: "https://www.mancity.com/mancitylegends/kevin-de-bruyne",
      },
      {
        name: "Lionel Messi", label: "Favourite player", subtitle: "La Pulga · Argentine",
        artwork: "messi-world-cup.webp",
        photo: {
          alt: "Lionel Messi holds the World Cup trophy above his head in front of Argentina supporters.",
          width: 4096, height: 2731,
        },
        story: {
          heading: "How Messi got me into football",
          text: "When I was little, I got an iPad and opened YouTube. I found football compilations about Messi and watched him dribble past everyone like he could defy physics. That was when I fell in love with football. I cried when Argentina lost the World Cup final in 2014. In 2022, I cried all over again, this time because they’d won.",
        },
        highlights: ["Captained Argentina to the 2022 FIFA World Cup title.", "Won the World Cup Golden Ball in both 2014 and 2022."],
        source: "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/lionel-messi-argentina-quotes-records",
      },
    ],
  },
  {
    id: "basketball",
    name: "Basketball",
    heading: "On the hardwood",
    description: "The Milwaukee Bucks and the Greek Freak.",
    team: {
      name: "Milwaukee Bucks", label: "Favourite team", subtitle: "Milwaukee, Wisconsin, USA",
      artwork: "fiserv.webp",
      credit: { file: "Milwaukee Fiserv Forum.jpg", author: "Fleyzk", license: "by-sa/4.0" },
      emblem: {
        artwork: "bucks", alt: "Milwaukee Bucks wordmark", width: 300, height: 144,
        credit: { file: "Milwaukee Bucks wordmark 2015-current.png", author: "Milwaukee Bucks wordmark", license: "publicdomain/mark/1.0" },
      },
      highlights: ["Won NBA championships in 1971 and 2021.", "Clinched the 2021 title against the Phoenix Suns at Fiserv Forum."],
      source: "https://www.nba.com/bucks/history/season-recaps",
      identitySource: "https://www.nba.com/bucks/identity",
    },
    athletes: [
      {
        name: "Giannis Antetokounmpo", label: "Favourite player", subtitle: "Greek Freak · Greek and Nigerian",
        artwork: "giannis.avif",
        photo: {
          alt: "Giannis Antetokounmpo smiles while holding the NBA championship and Finals MVP trophies.",
          width: 640, height: 800, position: "center top",
        },
        story: {
          heading: "How I got into the NBA",
          text: "I was bored during COVID and started following the NBA properly. Giannis’s story, from selling things on the streets of Athens to leading the Bucks, really inspired me. Then I watched him win the championship on TV in 2021. Just wow.",
        },
        highlights: ["Won back-to-back NBA MVP awards in 2019 and 2020.", "Won the 2021 NBA championship and Finals MVP, scoring 50 points in the clinching game."],
        source: "https://www.nba.com/news/giannis-wins-2021-finals-mvp",
      },
    ],
  },
  {
    id: "ufc",
    name: "UFC",
    heading: "Inside the Octagon",
    description: "Israel Adesanya, the Last Stylebender.",
    athletes: [
      {
        name: "Israel Adesanya", label: "Favourite fighter", subtitle: "The Last Stylebender · Nigerian–New Zealander",
        artwork: "adesanya.avif",
        photo: {
          alt: "Israel Adesanya looks over his shoulder with the UFC championship belt across his back.",
          width: 396, height: 594, position: "center top",
        },
        highlights: ["Defeated Robert Whittaker at UFC 243 to unify the middleweight title in 2019.", "Regained the middleweight title with a second-round knockout of Alex Pereira at UFC 287 in 2023."],
        source: "https://www.ufc.com/athlete/israel-adesanya",
      },
    ],
  },
  {
    id: "formula-1",
    name: "Formula 1",
    heading: "From lights out",
    description: "Max Verstappen and Grand Prix racing.",
    athletes: [
      {
        name: "Max Verstappen", label: "Favourite driver", subtitle: "Mad Max · Dutch",
        artwork: "verstappen.jpg",
        photo: {
          alt: "Max Verstappen raises his trophy on the 2021 Abu Dhabi Grand Prix podium.",
          width: 980, height: 600, position: "35% center",
        },
        story: {
          heading: "Why I picked Verstappen",
          text: "It seemed like everyone was supporting Hamilton, so I picked Verstappen because I wanted to be different. It stuck. What a man, what a racer.",
        },
        highlights: ["Won four consecutive Formula 1 drivers’ championships from 2021 to 2024.", "Won 19 of 23 Grands Prix in the 2023 season.", "Made his Formula 1 race debut at 17."],
        source: "https://www.formula1.com/en/drivers/max-verstappen",
      },
    ],
  },
];
