# Zoo Keeper — Phase 1: Game Concept & Planning

## 1. High-Level Concept
- **Title:** Zoo Keeper
- **Genre:** 2D Top-Down Animal Zoo Management Simulation
- **Perspective & Art Style:** Colorful 2D top-down (or slight 3/4 view) tile-based zoo park with distinct habitats, pathways, food stations, and animated animals and visitors.
- **Core Fantasy:** You are the head zookeeper responsible for keeping animals fed, clean, and happy while managing park funds and delighting visitors.

---

## 2. Gameplay Rules
1. **Animal Needs:** Every animal has three continuously decaying meters (0–100):
   - **Hunger:** Drops over time. Animals must be fed their matching food type (e.g., meat for carnivores, leaves/fruit for herbivores).
   - **Hygiene:** Drops as animals leave waste in their enclosure. Dirty enclosures lower happiness and attract complaints.
   - **Happiness:** Driven by hunger, hygiene, and enclosure crowding. Happy animals draw more visitors and generate tips.
2. **Enclosure Capacity:** Each habitat has a maximum animal capacity. Overcrowding accelerates happiness decay.
3. **Economy:** The player starts with a fixed budget (`$`). Selling tickets and keeping animals happy earn coins; buying food, cleaning supplies, and new animals cost coins.
4. **Visitor Flow:** Visitors enter through the main gate, walk along paths to view enclosures, and leave coins if the animals are happy—or lose patience and leave with a penalty if animals are neglected.
5. **Time & Shift Cycle:** Each level runs on a real-time day timer (e.g., 2–3 minutes per day) or until the win/fail condition is met.
6. **Fail Condition:** The game ends if **Zoo Rating** drops to `0` (3 neglected animals or too many unhappy visitors) or if the player runs out of money with no way to feed a starving animal.

---

## 3. Objectives
- **Primary Objective:** Reach the target **Score** and maintain a minimum **Average Animal Happiness** before the level timer ends (or complete all shift goals).
- **Secondary Objectives (Bonus):**
  - Keep zero animals below 25% hunger during the entire level.
  - Clean all enclosures before waste piles reach 3.
  - Earn bonus coins from consecutive happy visitor waves.

---

## 4. Player Controls
| Action | Keyboard | Mouse |
| :--- | :--- | :--- |
| Move Zookeeper | `W` `A` `S` `D` or Arrow Keys | Click-to-move (optional) |
| Interact (Feed / Clean / Pet) | `E` or `Space` | Left-click on animal/enclosure |
| Open Action / Shop Menu | `Q` or `Tab` | Click HUD buttons |
| Select Tool (Food / Broom / Vet Kit) | `1` `2` `3` | Click tool slot on HUD |
| Pause / Resume | `P` or `Esc` | Click Pause icon |

---

## 5. Scoring System
| Event | Points |
| :--- | :--- |
| Feed a hungry animal | `+20 pts` |
| Clean waste from an enclosure | `+15 pts` |
| Pet / play with an animal (happiness boost) | `+10 pts` |
| Happy visitor views an enclosure | `+10 pts` (+ coins) |
| Animal stays above 80% happiness for 15s | `+50 pts` (Care Streak bonus) |
| Complete level with 0 neglect warnings | `+200 pts` (Perfect Keeper bonus) |
| Animal drops below 20% hunger or hygiene | `-15 pts` |
| Unhappy visitor leaves the zoo | `-25 pts` |

---

## 6. Two-Level Progression

### Level 1: Sunny Meadow (Beginner)
- **Layout:** Small park with 2 enclosures (Herbivore Meadow & Forest Pen), 1 food dispenser, and 1 main gate.
- **Animals:** 2–4 gentle animals (e.g., Rabbits, Deer).
- **Decay Speed:** Slow, forgiving meter decay to teach feeding, cleaning, and visitor flow.
- **Goal:** Score **300 points**, keep average happiness **≥ 60%**, and survive a **90-second** shift.
- **Unlock:** Completing Level 1 unlocks Level 2.

### Level 2: Wild Savanna (Advanced)
- **Layout:** Larger park with 4 enclosures (Savanna, Jungle, Pond, and Predator Den), 2 food dispensers (Herbivore + Carnivore), and a Vet/Wash station.
- **Animals:** 6–8 mixed animals (e.g., Deer, Monkeys, Ducks, and Lions).
- **Decay Speed:** Faster meter decay, higher visitor traffic, and **two food types** (wrong food gives no benefit).
- **Random Event:** Occasional midday rush (extra visitors) or sudden mess spike in one enclosure.
- **Goal:** Score **750 points**, keep average happiness **≥ 70%**, and survive a **120-second** shift.
