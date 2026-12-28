import { bracketTopics } from "./bracket-topics";

export interface SeedSubject {
  name: string;
  code: string;
  level: string;
  colour: string;
  topics: { number: number; name: string; level: string | null }[];
  papers: { code: string; name: string }[];
}

const physicsTopics: [number, string, "AS" | "A2"][] = [
  [1, "Physical quantities and units", "AS"],
  [2, "Kinematics", "AS"],
  [3, "Dynamics", "AS"],
  [4, "Forces, density and pressure", "AS"],
  [5, "Work, energy and power", "AS"],
  [6, "Deformation of solids", "AS"],
  [7, "Waves", "AS"],
  [8, "Superposition", "AS"],
  [9, "Electricity", "AS"],
  [10, "D.C. circuits", "AS"],
  [11, "Particle physics", "AS"],
  [12, "Motion in a circle", "A2"],
  [13, "Gravitational fields", "A2"],
  [14, "Temperature", "A2"],
  [15, "Ideal gases", "A2"],
  [16, "Thermodynamics", "A2"],
  [17, "Oscillations", "A2"],
  [18, "Electric fields", "A2"],
  [19, "Capacitance", "A2"],
  [20, "Magnetic fields", "A2"],
  [21, "Electromagnetic induction", "A2"],
  [22, "Alternating currents", "A2"],
  [23, "Quantum physics", "A2"],
  [24, "Nuclear physics", "A2"],
  [25, "Medical physics", "A2"],
  [26, "Astronomy and cosmology", "A2"],
];

export const SEED_SUBJECTS: SeedSubject[] = [
  {
    name: "Physics",
    code: "9702",
    level: "A Level",
    colour: "#2563eb",
    topics: physicsTopics.map(([number, name, level]) => ({ number, name, level })),
    papers: [
      { code: "P1", name: "Paper 1: Multiple Choice" },
      { code: "P2", name: "Paper 2: AS Level Structured Questions" },
      { code: "P3", name: "Paper 3: Advanced Practical Skills" },
      { code: "P4", name: "Paper 4: A Level Structured Questions" },
      { code: "P5", name: "Paper 5: Planning, Analysis and Evaluation" },
      // 9702 currently has five components; P6 is kept as requested and can be renamed.
      { code: "P6", name: "Paper 6" },
    ],
  },
  {
    name: "Computer Science",
    code: "9608",
    level: "A Level",
    colour: "#059669",
    topics: bracketTopics("9608"),
    papers: [],
  },
  {
    name: "Biology",
    code: "9700",
    level: "AS Level",
    colour: "#d97706",
    topics: bracketTopics("9700"),
    papers: [],
  },
];
