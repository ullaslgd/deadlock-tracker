export type GuideCategory =
  | "Laning"
  | "Movement"
  | "Combat"
  | "Builds"
  | "Objectives";

export interface GuideStep {
  heading: string;
  detail: string;
}

export interface Guide {
  slug: string;
  title: string;
  category: GuideCategory;
  difficulty: "Core" | "Intermediate" | "Macro";
  readTime: string;
  image: string;
  imageAlt: string;
  summary: string;
  intro: string;
  steps: GuideStep[];
  keyTakeaway: string;
  mistakes: string[];
  links?: { href: string; label: string }[];
}

export const guides: Guide[] = [
  {
    slug: "secure-souls",
    title: "Secure Souls Under Pressure",
    category: "Laning",
    difficulty: "Core",
    readTime: "3 min",
    image: "/images/guide-laning.jpg",
    imageAlt:
      "Twilight Manhattan lane glowing with floating soul orbs beneath streetlamps",
    summary:
      "Control orb timings and cover angles so opponents never steal your wave economy.",
    intro:
      "Early lane leads in Deadlock are built one soul orb at a time. Winning the soul battle does not require solo kills—it comes from positioning around cover, managing your magazine, and reading where your opponent is aiming.",
    steps: [
      {
        heading: "Hold cover before the trooper drops",
        detail:
          "Stand near a doorway, pillar, or bridge corner with a direct sightline onto the lowest-health trooper. Keep at least three rounds in your magazine so you can both finish the trooper and pop the rising soul orb immediately.",
      },
      {
        heading: "Punish split enemy attention",
        detail:
          "Watch where your lane opponent aims. The instant they turn toward a different trooper or duck back to reload, step out and secure your orb before their crosshair recovers.",
      },
      {
        heading: "Respect double-angle pressure",
        detail:
          "If stepping out for a risky orb exposes you to two opponents at once, stay behind cover and prepare for the next trooper instead. Trading half your health bar for one orb loses the lane faster than a missed deny.",
      },
    ],
    keyTakeaway:
      "Reload before the wave hits half health—an empty magazine costs more souls than missing a poke shot.",
    mistakes: [
      "Emptying your clip into an enemy hero right as two troopers hit low health.",
      "Standing in the open street center while waiting for an orb to spawn.",
      "Chasing a single deny deep past the enemy Guardian.",
    ],
  },
  {
    slug: "trade-with-exit",
    title: "Trade With an Exit in Mind",
    category: "Laning",
    difficulty: "Core",
    readTime: "3 min",
    image: "/images/guide-trading.jpg",
    imageAlt:
      "Brick corner and arched alleyway offering tactical cover in nocturnal Manhattan",
    summary:
      "Pick your escape corner before stepping forward so short exchanges stay in your favor.",
    intro:
      "Good lane trades are planned backward from the exit. Before firing a shot, decide how you will break line of sight when the enemy shoots back or reinforcements arrive.",
    steps: [
      {
        heading: "Anchor yourself to a short corner",
        detail:
          "Pick the wall or pillar you will duck behind before you peek. A tight angle lets you end the trade the moment your magazine empties or an enemy projectile comes your way.",
      },
      {
        heading: "Trade into spent cooldowns",
        detail:
          "Wait for the opponent to spend a key damage or crowd-control ability on clearing the wave. Step out immediately while that skill is unavailable, keeping at least one stamina bar for the retreat.",
      },
      {
        heading: "Cash in on the wave afterward",
        detail:
          "When your opponent backs off to heal or use Healing Rite, do not blindly chase into fog. Clear the remaining troopers, secure every orb, and deny theirs while they sit behind cover.",
      },
    ],
    keyTakeaway:
      "Never burn your final stamina bar to engage unless you have a confirmed kill.",
    mistakes: [
      "Dashing forward into a minion wave and taking free trooper aggro.",
      "Continuing to peek after your magazine hits zero.",
      "Ignoring the wave to chase a low-health target under their Guardian.",
    ],
  },
  {
    slug: "crates-and-camps",
    title: "Farm Crates & Side Camps",
    category: "Laning",
    difficulty: "Intermediate",
    readTime: "3 min",
    image: "/images/guide-farming.jpg",
    imageAlt:
      "Occult backroom stacked with glowing wooden supply crates and golden idols",
    summary:
      "Turn spare seconds between pushed waves into steady souls and permanent stat buffs.",
    intro:
      "The alleys and storefronts beside every lane hold golden idols, breakable crates, and neutral camps. Collecting them between waves accelerates your item spikes without sacrificing lane presence.",
    steps: [
      {
        heading: "Shove the wave past midline first",
        detail:
          "Only step away from the street once enemy troopers are cleared or pushed toward their Guardian. That forces opponents to answer the wave while you farm safely.",
      },
      {
        heading: "Sweep nearby interiors for crates and idols",
        detail:
          "Duck through adjacent shops, subways, and upper balconies to smash crates and golden statues. Golden idol buffs stack silently across the match into real weapon and spirit advantages.",
      },
      {
        heading: "Take small haunts on clean timers",
        detail:
          "Clear small side camps only when your Guardian is unthreatened and you can return before the next wave arrives. If an opponent is low while clearing theirs, contest the camp or punish their tower.",
      },
    ],
    keyTakeaway:
      "Lane waves come first—side camps and crates are bonus income between waves, never a replacement for wave souls.",
    mistakes: [
      "Leaving a full enemy wave hitting your Guardian to clear a medium camp.",
      "Spending half your health tanking a camp early with no sustain.",
      "Walking past breakable crates on rotations without meleeing them.",
    ],
  },
  {
    slug: "stamina-escape",
    title: "Master Dash-Jumps & Stamina",
    category: "Movement",
    difficulty: "Core",
    readTime: "4 min",
    image: "/images/guide-movement.jpg",
    imageAlt:
      "Elevated Art Deco rooftops and glowing overhead transit zipline cables",
    summary:
      "Cross open streets faster with dash-jumps and preserve your last bar for escapes.",
    intro:
      "Movement separates survivors from easy picks in Deadlock. Combining dashes, jumps, and slides lets you cross danger zones quickly while keeping stamina ready when fights break out.",
    steps: [
      {
        heading: "Identify cover before crossing",
        detail:
          "Before moving across an exposed avenue, spot the next doorway, kiosk, or subway stair. Cross at angles where a single dash puts a solid wall between you and enemy fire.",
      },
      {
        heading: "Build dash-jump muscle memory",
        detail:
          "Press Dash and hit Jump right as the dash momentum peaks, then crouch on landing to carry a slide across flat or downhill streets. Practice the rhythm until the distance becomes second nature.",
      },
      {
        heading: "Hold one bar for reactions",
        detail:
          "During a skirmish, resist spending all your stamina closing the gap. Keeping one bar lets you dodge heavy melee swings, hook setups, or ultimate telegraphs.",
      },
    ],
    keyTakeaway:
      "A timed dash-jump covers nearly twice the distance of a normal dash while costing only one stamina bar.",
    mistakes: [
      "Double-dashing straight down an open street with zero stamina left for cover.",
      "Forgetting to slide down slopes to reload without losing speed.",
      "Fighting on low ground when rooftop vents or bounce pads are two steps away.",
    ],
  },
  {
    slug: "plan-rotation",
    title: "Plan Smarter Rotations",
    category: "Movement",
    difficulty: "Macro",
    readTime: "3 min",
    image: "/images/guide-rotations.jpg",
    imageAlt:
      "Misty New York rooftops and illuminated bridges connecting adjacent lanes",
    summary:
      "Leave lane without losing your tower and arrive where fights actually pay off.",
    intro:
      "A failed roam costs two waves of souls and tower damage. Before leaving your lane, verify your wave state, ping your target, and commit only if the play stays open.",
    steps: [
      {
        heading: "Stabilize your lane first",
        detail:
          "Check your incoming trooper wave before rotating. Clear approaching enemy minions or coordinate with a teammate so your Guardian does not fall for free while you travel.",
      },
      {
        heading: "Rotate toward reliable setup",
        detail:
          "Ping the lane you plan to gank and prioritize allies who bring a stun, root, or slow. Arriving behind an overextended opponent with teammate crowd control guarantees the pick.",
      },
      {
        heading: "Abort early if the window closes",
        detail:
          "Check the minimap halfway across the map. If the enemy backed under tower, pivot immediately to steal a camp, break crates, or catch an empty wave instead of lurking idle.",
      },
    ],
    keyTakeaway:
      "Every rotation should convert into a kill, a tower, or stolen enemy farm—never wait unseen in an empty alley.",
    mistakes: [
      "Walking across two lanes only to arrive after the enemy already ziplined out.",
      "Leaving your lane Guardian unguarded against a double wave.",
      "Rotating without pinging, causing your teammate to back off right as you arrive.",
    ],
  },
  {
    slug: "melee-and-parry",
    title: "Win Melee & Parry Mindgames",
    category: "Combat",
    difficulty: "Intermediate",
    readTime: "3 min",
    image: "/images/guide-combat.jpg",
    imageAlt:
      "Nocturnal Art Deco courtyard lit by golden clash sparks and purple arcane runes",
    summary:
      "Read heavy melee audio cues, bait enemy parries, and punish stunned targets cleanly.",
    intro:
      "Close-quarters duels in Deadlock turn on a single parry. Knowing when to press Parry—and when to fake a swing—gives you massive burst openings in every stage of the game.",
    steps: [
      {
        heading: "React to the heavy melee audio cue",
        detail:
          "Every heavy melee winds up with a sharp metallic sound and forward lunge. When an opponent charges around a corner or chases you into a tight doorway, tap Parry right before impact.",
      },
      {
        heading: "Bait parries before committing",
        detail:
          "If an enemy expects a melee finisher, run into close range and fire your gun or cast a light ability first, or angle a heavy swing slightly wide to trigger their parry cooldown safely.",
      },
      {
        heading: "Punish the full stun window",
        detail:
          "Landing a parry locks the attacker in place and amplifies melee damage taken. Immediately follow with a heavy melee and your highest-damage ability before they recover.",
      },
    ],
    keyTakeaway:
      "Missing a parry leaves you defenseless—only press it on clear audio cues or predictable close-range lunges.",
    mistakes: [
      "Panic-parrying in open gunfire where nobody is in melee range.",
      "Spamming predictable heavy melees against Rebuttal or Counterspell holders.",
      "Walking away after landing a parry instead of chaining a heavy melee punish.",
    ],
  },
  {
    slug: "adapt-top-build",
    title: "Adapt Top Player Builds",
    category: "Builds",
    difficulty: "Core",
    readTime: "4 min",
    image: "/images/guide-builds.jpg",
    imageAlt:
      "Illuminated occult shop counter displaying spirit, weapon, and vitality relics",
    summary:
      "Read ranked builds for their core idea, then swap slots to counter what is killing you.",
    intro:
      "Top player builds give you a proven foundation, not a rigid script. Adapting one or two slots around the enemy team's actual threats often decides close matches.",
    steps: [
      {
        heading: "Identify the build's core win condition",
        detail:
          "Open a ranked build and inspect its early and mid-game groups. Notice whether the author is scaling sustained gunfire, burst spirit combos, or front-line sustain.",
      },
      {
        heading: "Check your incoming damage breakdown",
        detail:
          "After a tough death, look at what actually killed you. If sustained bullets forced you out, buy bullet resistance; if crowd control locked you down, slot Debuff Reducer or Unstoppable; if healing carried the enemy, prioritize Healbane or Toxic Bullets.",
      },
      {
        heading: "Plan active item windows",
        detail:
          "Read each active item's trigger before spending souls. Items like Healing Rite, Metal Skin, or Warp Stone only deliver value if you bind comfortable keys and anticipate when to press them.",
      },
    ],
    keyTakeaway:
      "One well-timed counter item outperforms two extra damage items when playing from behind.",
    mistakes: [
      "Blindly following a glass-cannon shopping list while dying every fight to spirit burst.",
      "Buying four active items you forget to press in skirmishes.",
      "Delaying anti-heal against sustain-heavy lineups until the base is already falling.",
    ],
    links: [
      { href: "/builds", label: "Explore Top Builds" },
      { href: "/items", label: "Browse All Items" },
    ],
  },
  {
    slug: "mid-boss-rejuv",
    title: "Control Mid-Boss & Rejuvenator",
    category: "Objectives",
    difficulty: "Macro",
    readTime: "4 min",
    image: "/images/guide-objectives.jpg",
    imageAlt:
      "Subterranean Art Deco temple chamber with glowing Rejuvenator crystal",
    summary:
      "Call Mid-Boss only after earning map pressure and secure the falling crystal cleanly.",
    intro:
      "Mid-Boss and the Rejuvenator crystal swing late-game sieges faster than any other objective—and cause the biggest throws when started at the wrong moment.",
    steps: [
      {
        heading: "Earn a numbers or wave advantage first",
        detail:
          "Do not walk into the pit while six enemies are alive and unseen. Pick off a key initiator or shove side lanes deep so opponents must show elsewhere on the map.",
      },
      {
        heading: "Assign a pit lookout",
        detail:
          "Keep one teammate with crowd control or burst watching the upper drop-ins while the rest burn the boss. Watch the HUD roar threshold marker so the roar never catches your team off guard.",
      },
      {
        heading: "Save heavy hits for the crystal",
        detail:
          "Once Mid-Boss falls, hold your heavy melee, abilities, and parries for the descending Rejuvenator crystal. Claiming the crystal gives your team faster respawns and boosted push power.",
      },
    ],
    keyTakeaway:
      "The pit becomes a cage if the enemy arrives with ultimates up—earn vision and wave control before starting.",
    mistakes: [
      "Starting Mid-Boss with all lanes pushed against your own base.",
      "Burning every cooldown on the boss and getting out-punched on the crystal drop.",
      "Letting all six teammates tunnel on the boss with nobody watching the entrances.",
    ],
  },
  {
    slug: "win-to-objective",
    title: "Turn Won Fights Into Objectives",
    category: "Objectives",
    difficulty: "Core",
    readTime: "3 min",
    image: "/images/guide-siege.jpg",
    imageAlt:
      "Reinforced stone Guardian archway under siege along a glowing avenue",
    summary:
      "Convert kills into Guardians, Walkers, and Shrines immediately instead of drifting back to farm.",
    intro:
      "Winning a team fight only matters if you take territory afterward. Every dead enemy is a countdown timer on an exposed Guardian, Walker, or Shrine.",
    steps: [
      {
        heading: "Ping the nearest reachable structure immediately",
        detail:
          "As the fight concludes, count surviving allies and locate the closest pushed wave. Ping the Guardian or Walker right away so everyone moves toward the same lane together.",
      },
      {
        heading: "Let troopers drop backdoor protection",
        detail:
          "Escort your trooper wave into tower range before spending ammo on the structure. While one or two players hit the objective, keep another watching flanking routes.",
      },
      {
        heading: "Reset before respawns punish greed",
        detail:
          "Watch the enemy respawn timers at the top of the screen. Back off cleanly a few seconds before enemies return on ziplines, spend your earned souls, and set up the next map play.",
      },
    ],
    keyTakeaway:
      "Banking one clean Walker and resetting safely beats overstaying three seconds and giving away shutdown bounties.",
    mistakes: [
      "Winning a mid-game fight and splitting into three separate jungle camps.",
      "Diving past a Shrine toward enemy spawn while low on health.",
      "Sitting on 4,000 unspent souls during the next defensive wave.",
    ],
    links: [{ href: "/heroes", label: "Explore Hero Roster" }],
  },
];

export function getGuideBySlug(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}
