// v3 "I find bridges" — contenido. Solo inglés. CV siempre en bullets.
// Etapa 1 completa (prototipo). El resto son fichas mínimas con el puente decidido el 2026-11-30.

export const STAGES = [
  {
    id: "usa",
    n: "01",
    short: "USA",
    title: "One year in the USA",
    org: "Southport High School",
    place: "Indianapolis, Indiana",
    years: "2019 — 2020",
    ageFrom: 15,
    ageTo: 16,
    bridge: "Old Washington Street Bridge",
    bridgeNote: "White River · Indianapolis",
    bullets: [
      "A full school year abroad at 15.",
      "National Honor Society.",
      "Sectional & Regional soccer champion, a first in the school's history.",
    ],
    // Intro del puente: adelanta lo que hay sin nombrar los logros.
    teaser: "At 15, a school year far from home.",
    learning: "English, a new culture and a new way of working.",
    // members: logros agrupados en una sola recogida (2026-11-30: máximo 4 recogidas por puente para acortar el paseo, sin quitar ningún logro).
    // at: posición a lo largo del puente (0 = arranque, 1 = final). image: ruta opcional a una foto real (p. ej. "assets/usa/soccer.jpg"); sin ella sale la ilustración.
    items: [
      { id: "english", at: 0.14, kind: "Learning", label: "English", note: "Fluent by the end of the year.", color: "#6fb7ff", icon: "book" },
      { id: "culture", at: 0.33, kind: "Learnings", label: "A new culture, a new way of working", note: "", color: "#5fd6b0", icon: "globe", members: [
        { kind: "Learning", label: "A new culture", note: "Far from home, on purpose." },
        { kind: "Learning", label: "Work culture", note: "Show up, every day." },
      ] },
      { id: "soccer", at: 0.52, kind: "Award", label: "Sectional & Regional champion", note: "IHSAA soccer · a first for Southport.", color: "#ffffff", icon: "ball" },
      { id: "nhs", at: 0.71, kind: "Award", label: "National Honor Society", note: "Southport High School, 2020.", color: "#f2c14e", icon: "medal" },
    ],
  },
  {
    id: "sputnik",
    n: "02",
    short: "Sputnik",
    title: "Sputnik Fellowship",
    org: "Fundación El Mundo Que Viene",
    place: "Seville, Spain",
    years: "2021",
    ageFrom: 16,
    ageTo: 17,
    bridge: "Triana Bridge",
    bridgeNote: "Guadalquivir · Seville",
    bullets: [
      "Sputnik Fellow, Fundación El Mundo Que Viene.",
      "National runner-up, ESIC Business Challenge.",
      "Silver medal, ARCYTAN Science & Tech Olympiad (ETSI, University of Seville).",
      "Winning team, Building Engineering Olympiad (University of Granada).",
    ],
    teaser: "Back home in Seville. This is where the spark shows up.",
    learning: "The spark: make stuff.",
    items: [
      { id: "spark", at: 0.16, kind: "Learning", label: "The spark", note: "Sputnik Fellowship, 2021.", color: "#f2c14e", icon: "spark" },
      { id: "awards21", at: 0.44, kind: "Awards", label: "Three awards in 2021", note: "", color: "#dfe6ff", icon: "trophy", members: [
        { kind: "Award", label: "ESIC Business Challenge", note: "National runner-up." },
        { kind: "Award", label: "ARCYTAN Olympiad", note: "Silver medal · Science & Tech, University of Seville." },
        { kind: "Award", label: "Building Engineering Olympiad", note: "Winning team · University of Granada." },
      ] },
      { id: "make", at: 0.71, kind: "Learning", label: "Make stuff", note: "Build things.", color: "#ff8a5c", icon: "gear" },
    ],
  },
  {
    id: "boom-social",
    n: "03",
    short: "Boom Social",
    title: "Boom Tickets, the social app",
    org: "Boom Tickets · Co-Founder & CEO",
    place: "Seville, Spain",
    years: "2021 — 22",
    ageFrom: 17,
    ageTo: 18,
    bridge: "Alamillo Bridge",
    bridgeNote: "Guadalquivir · Seville",
    bullets: [
      "Co-founded Boom Tickets at 17, as a nightlife social app.",
      "The social app lasted six months.",
      "Top 100 Young Entrepreneurs of Andalusia.",
      "Demo Day finalist (top 10 of 400), Andalucía Emprende.",
      "Winning team, Cepsa Innovation Challenge.",
    ],
    teaser: "First company, at 17. Not everything on this bridge goes to plan.",
    learning: "Trying and failing beats not trying at all.",
    // Tropiezo: el personaje cae y se levanta. No va a la mochila ni suma XP.
    setback: { at: 0.49, label: "The social app didn't make it", note: "Six months in, it was over. Get up." },
    items: [
      { id: "founder", at: 0.13, kind: "Milestone", label: "Co-founder at 17", note: "Boom Tickets, July 2021.", color: "#f2c14e", icon: "spark" },
      { id: "awards22", at: 0.33, kind: "Awards", label: "Three awards as a founder", note: "", color: "#dfe6ff", icon: "trophy", members: [
        { kind: "Award", label: "Top 100 Young Entrepreneurs", note: "Andalusia · Andalucía Emprende." },
        { kind: "Award", label: "Demo Day finalist", note: "Top 10 of 400 · Andalucía Emprende." },
        { kind: "Award", label: "Cepsa Innovation Challenge", note: "Winning team · Cepsa · Hunger4Innovation." },
      ] },
      { id: "failing", at: 0.64, kind: "Learning", label: "Trying and failing beats not trying", note: "The lesson the social app left behind.", color: "#6fb7ff", icon: "book" },
      { id: "pivot", at: 0.80, kind: "Milestone", label: "The pivot", note: "From social app to B2B SaaS, 2022.", color: "#ff8a5c", icon: "gear" },
    ],
  },
  {
    id: "boom-saas",
    n: "04",
    short: "Boom SaaS",
    title: "Boom Tickets, the SaaS",
    org: "Boom Tickets · Co-Founder & CEO",
    place: "Porto, Portugal",
    years: "2022 — 24",
    ageFrom: 18,
    ageTo: 20,
    bridge: "Dom Luís I Bridge",
    bridgeNote: "Douro · Porto",
    bullets: [
      "Pivoted the social app into a 360º B2B SaaS for nightclubs and venues.",
      "Moved to Porto for a month with my co-founder to open the Portuguese market.",
      "Accelerated by espacio_RES (Impulse III).",
      "Winner, European Innovation Academy.",
      "Winner, Santander X Explorer, among entrepreneurs from 12 countries.",
    ],
    teaser: "Same company, a different product. This time, all in.",
    learning: "Find what you love and, if you're going to try, go all in.",
    items: [
      { id: "saas", at: 0.14, kind: "Milestones", label: "The SaaS", note: "", color: "#ff8a5c", icon: "gear", members: [
        { kind: "Milestone", label: "B2B SaaS for nightlife", note: "Ticketing and operations for clubs and venues." },
        { kind: "Program", label: "Impulse III accelerator", note: "espacio_RES." },
      ] },
      { id: "porto", at: 0.34, kind: "Milestone", label: "A month in Porto", note: "Living there with my co-founder to open the market.", color: "#6f9ac8", icon: "globe" },
      { id: "wins23", at: 0.54, kind: "Awards", label: "Two wins in 2023", note: "", color: "#f2c14e", icon: "trophy", members: [
        { kind: "Award", label: "European Innovation Academy", note: "Winner." },
        { kind: "Award", label: "Santander X Explorer", note: "Winner · entrepreneurs from 12 countries." },
      ] },
      { id: "allin", at: 0.74, kind: "Learning", label: "Go all in", note: "Find what you love and commit.", color: "#6fb7ff", icon: "book" },
    ],
  },
  {
    id: "coverexperiences",
    n: "05",
    short: "Cover Exp.",
    title: "CoverExperiences",
    org: "CoverManager · CoverExperiences Lead",
    place: "Seville, Spain",
    years: "2024",
    ageFrom: 20,
    ageTo: 21,
    bridge: "Los Remedios Bridge",
    bridgeNote: "Guadalquivir · Seville",
    bullets: [
      "Boom Tickets joined CoverManager in June 2024 to create its nightlife vertical.",
      "Created and scaled the nightlife vertical to €30M GTV a year in the first 8 months, EBITDA-positive (now €60M+).",
      "Onboarded tier-1 clients O Beach, Lío Ibiza and Starlite Marbella.",
    ],
    teaser: "The startup becomes a vertical inside a bigger company.",
    learning: "To be the best, stick to the best.",
    items: [
      { id: "vertical", at: 0.14, kind: "Milestones", label: "CoverExperiences", note: "", color: "#ff6a5c", icon: "blocks", members: [
        { kind: "Milestone", label: "Boom joins CoverManager", note: "June 2024." },
        { kind: "Milestone", label: "CoverExperiences", note: "CoverManager's nightlife vertical." },
      ] },
      { id: "gtv", at: 0.34, kind: "Result", label: "€30M GTV a year", note: "In the first 8 months, EBITDA-positive. Now at €60M+.", color: "#5fd6b0", icon: "trophy" },
      { id: "clients", at: 0.54, kind: "Result", label: "O Beach · Lío Ibiza · Starlite", note: "Tier-1 clients onboarded.", color: "#dfe6ff", icon: "medal" },
      { id: "best", at: 0.74, kind: "Learning", label: "Stick to the best", note: "To be the best, stick to the best.", color: "#6fb7ff", icon: "book" },
    ],
  },
  {
    id: "htg",
    n: "06",
    short: "HTG",
    title: "Building the new Cover",
    org: "HTG · CoverManager + Zenchef",
    place: "Paris, France",
    years: "2025 —",
    ageFrom: 21,
    ageTo: 22,
    bridge: "Bir-Hakeim Bridge",
    bridgeNote: "Seine · Paris",
    bullets: [
      "The target: a €1,000M company from Seville, Spain.",
      "CoverManager and Zenchef merge into HTG, backed by PSG.",
      "Redesigned Support, Onboarding and Customer Success across 4 markets: first-hour resolution up 21%, with case volume up 49%.",
      "Cut early churn by 57% and onboarding no-shows by 64%.",
      "Turning around Southern Europe and LATAM: from 70% of target for 3 months to 110% in 2 months.",
      "Defined and executed the launch strategy for the new core product (15,000+ customers).",
    ],
    // HTG abre con el objetivo, redactado como en la web principal ("a €1,000M company from Seville, Spain").
    teaser: "The target: a €1,000M company from Seville, Spain.",
    learning: "Work hard with people you can learn from early: it compounds.",
    items: [
      { id: "unicorn", at: 0.13, kind: "Goal", label: "A €1,000M company from Seville", note: "The target.", color: "#f2c14e", icon: "spark" },
      { id: "merger", at: 0.33, kind: "Milestones", label: "HTG is born", note: "", color: "#ff8a5c", icon: "blocks", members: [
        { kind: "Milestone", label: "HTG is born", note: "CoverManager + Zenchef, backed by PSG." },
        { kind: "Milestone", label: "The new Cover", note: "Launch strategy for the new core product." },
      ] },
      { id: "results", at: 0.53, kind: "Results", label: "Three turnarounds", note: "", color: "#5fd6b0", icon: "trophy", members: [
        { kind: "Result", label: "First-hour resolution +21%", note: "24-hour +14%, while case volume grew 49%." },
        { kind: "Result", label: "Early churn −57%", note: "Onboarding no-shows −64%." },
        { kind: "Result", label: "Sales: 70% → 110% of target", note: "Southern Europe and LATAM, in 2 months." },
      ] },
      { id: "compounds", at: 0.74, kind: "Learnings", label: "It compounds", note: "", color: "#6fb7ff", icon: "book", members: [
        { kind: "Learning", label: "It compounds", note: "Work hard with people you can learn from early." },
        { kind: "Learning", label: "The average of 5", note: "You're the average of the five people around you." },
      ] },
    ],
  },
  {
    id: "next",
    n: "07",
    short: "Next",
    title: "What's the next bridge?",
    org: "",
    place: "Still to find",
    years: "Next",
    ageFrom: 22,
    ageTo: 22,
    bridge: "The next bridge",
    bridgeNote: "",
    bullets: [],
    teaser: "No map for this one.",
    learning: "Believe in the extraordinary.",
    items: [
      { id: "extraordinary", at: 0.12, kind: "Learning", label: "Believe in the extraordinary", note: "Exponential Fellowship.", color: "#f2c14e", icon: "spark" },
      { id: "ai", at: 0.36, kind: "Tool", label: "AI", note: "What the next bridge gets built with.", color: "#8fe9ff", icon: "gear" },
    ],
  },
];

// Fotos disponibles para el recorrido (carpeta assets/story/). Añade aquí el nombre de cada archivo que subas:
//   - foto de una etapa (tarjeta del checkpoint y panel de detalle): "<n>-<id>.jpg", p. ej. "01-usa.jpg"
//   - foto de una recogida (tarjeta grande al coger un logro):       "<id>.jpg",     p. ej. "soccer.jpg"
export const PHOTOS = [];

// Total de objetos previstos en el juego completo (para la curva de interés compuesto del HUD).
export const TOTAL_ITEMS = 37;   // todos los logros del juego: la curva del HUD llega al final en la última pantalla
