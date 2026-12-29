/**
 * Global configuration, scoring rules, and level definitions for Zoo Keeper.
 */
const CONFIG = {
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 540,
  PLAYER_SPEED: 220,
  STARTING_COINS: 100,
  STARTING_RATING: 3,

  SCORING: {
    FEED_ANIMAL: 20,
    CLEAN_WASTE: 15,
    PET_ANIMAL: 10,
    HAPPY_VISITOR: 10,
    CARE_STREAK: 50,
    PERFECT_KEEPER: 200,
    NEGLECT_PENALTY: -15,
    UNHAPPY_VISITOR_PENALTY: -25
  },

  COLORS: {
    GRASS: "#6da34d",
    PATH: "#d8c39e",
    PATH_BORDER: "#bfa67a",
    FENCE: "#7c5333",
    WATER: "#4da6d6",
    PLAYER: "#f5c542",
    TEXT_DARK: "#1d2b1f"
  },

  LEVELS: [
    {
      id: 1,
      name: "Sunny Meadow (Training)",
      duration: 0, // 0 = no time limit (beginner training mode)
      targetScore: 150,
      minHappiness: 55,
      decayMultiplier: 0.7,
      enclosures: [
        {
          id: "meadow",
          name: "Herbivore Meadow",
          x: 90,
          y: 70,
          w: 320,
          h: 190,
          color: "#8bc34a",
          foodType: "herbivore",
          capacity: 3,
          animals: [
            { species: "Zebra", color: "#f5f5f5", foodType: "herbivore" },
            { species: "Giraffe", color: "#f4b942", foodType: "herbivore" }
          ]
        },
        {
          id: "forest",
          name: "Forest Pen",
          x: 550,
          y: 70,
          w: 320,
          h: 190,
          color: "#7cb342",
          foodType: "herbivore",
          capacity: 3,
          animals: [
            { species: "Elephant", color: "#90a4ae", foodType: "herbivore" },
            { species: "Monkey", color: "#8d6e63", foodType: "herbivore" }
          ]
        }
      ],
      foodStations: [
        { id: "herb_station", label: "Herbivore Food", x: 480, y: 420, foodType: "herbivore", color: "#4caf50" }
      ]
    },
    {
      id: 2,
      name: "Wild Savanna",
      duration: 90,
      targetScore: 500,
      minHappiness: 70,
      decayMultiplier: 1.85,
      foodCost: 10,
      maxVisitors: 12,
      visitorInterval: 3.6,
      visitorSpeedMultiplier: 1.45,
      habitatWarningThreshold: 70,
      enclosures: [
        {
          id: "savanna",
          name: "Savanna Plains",
          x: 60,
          y: 50,
          w: 260,
          h: 160,
          color: "#c5b358",
          foodType: "herbivore",
          capacity: 3,
          animals: [
            { species: "Zebra", color: "#f5f5f5", foodType: "herbivore" },
            { species: "Giraffe", color: "#f4b942", foodType: "herbivore" }
          ]
        },
        {
          id: "jungle",
          name: "Monkey Jungle",
          x: 350,
          y: 50,
          w: 260,
          h: 160,
          color: "#558b2f",
          foodType: "herbivore",
          capacity: 3,
          animals: [
            { species: "Monkey", color: "#8d6e63", foodType: "herbivore" },
            { species: "Monkey", color: "#795548", foodType: "herbivore" }
          ]
        },
        {
          id: "elephant_yard",
          name: "Elephant Yard",
          x: 640,
          y: 50,
          w: 260,
          h: 160,
          color: "#9ccc65",
          foodType: "herbivore",
          capacity: 3,
          animals: [
            { species: "Elephant", color: "#90a4ae", foodType: "herbivore" },
            { species: "Elephant", color: "#78909c", foodType: "herbivore" }
          ]
        },
        {
          id: "predator",
          name: "Lion Den",
          x: 350,
          y: 260,
          w: 260,
          h: 150,
          color: "#a1887f",
          foodType: "carnivore",
          capacity: 2,
          animals: [
            { species: "Lion", color: "#e09f3e", foodType: "carnivore" },
            { species: "Lion", color: "#d49435", foodType: "carnivore" }
          ]
        }
      ],
      foodStations: [
        { id: "herb_station", label: "Herbivore Food", x: 200, y: 465, foodType: "herbivore", color: "#4caf50" },
        { id: "carn_station", label: "Carnivore Food", x: 760, y: 465, foodType: "carnivore", color: "#d9534f" }
      ],
      blockers: [
        { startX: 110, startY: 340, endX: 850, endY: 340, w: 46, h: 24, speed: 95 },
        { startX: 700, startY: 445, endX: 260, endY: 445, w: 44, h: 24, speed: 80 }
      ]
    }
  ]
};
