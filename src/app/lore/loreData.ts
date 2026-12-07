export interface TimelineEvent {
  era: string;
  title: string;
  summary: string;
  detail: string;
}

export interface PatronProfile {
  id: "amber-hand" | "sapphire-flame";
  factionName: string;
  entityTitle: string;
  alignment: string;
  accentClass: string;
  borderClass: string;
  badgeClass: string;
  summary: string;
  motives: string[];
}

export interface FactionProfile {
  name: string;
  subtitle: string;
  influence: string;
  description: string;
  notableTies: string;
}

export const worldPillars = [
  {
    eyebrow: "Setting",
    title: "The Cursed Apple",
    description:
      "An alternate-history, occult-drenched New York City where Art Deco skylines tower over blood wards, spirit conduits, gargoyles, and back-alley pacts.",
  },
  {
    eyebrow: "Nexus",
    title: "The Astral Gate",
    description:
      "A dormant dimensional rift hidden beneath Central Park. As the boundary between planes thins, cosmic entities use it as a doorway into reality.",
  },
  {
    eyebrow: "Catalyst",
    title: "Spirit & Soul Energy",
    description:
      "Mystic energy permeates industry, weaponry, and street crime alike—powering corporate arms factories as easily as ancient incantations.",
  },
] as const;

export const maelstromTimeline: TimelineEvent[] = [
  {
    era: "Pre-Maelstrom",
    title: "Magic in the Shadows",
    summary:
      "Supernatural forces remained veiled behind folklore, witch trials, and secretive bloodlines.",
    detail:
      "Before the late nineteenth century, ordinary citizens treated curses, spirits, and monsters as superstition. Occultists operated in quiet cabals, keeping dimensional anomalies hidden from public view.",
  },
  {
    era: "Late 1800s",
    title: "The First Maelstrom",
    summary:
      "A cataclysmic celestial rupture tore open the veil and flooded the world with the occult.",
    detail:
      "The First Maelstrom shattered the barrier between the mortal plane and the astral realms. Magic became an undeniable public reality, historic anomalies awakened, and figures bound to old curses returned to walk the streets.",
  },
  {
    era: "Early 20th Century",
    title: "Rise of Spirit-Tech & Oversight",
    summary:
      "Corporations weaponized anomalous energy while regulatory commissions raced to contain it.",
    detail:
      "New York evolved into the Cursed Apple—a metropolis rebuilt on occult infrastructure. Industrial giants like Fairfax Industries turned spirit energy into munitions, prompting the creation of agencies like OSIC to police rogue magic.",
  },
  {
    era: "The Present Convergence",
    title: "The Second Maelstrom & The Ritual",
    summary:
      "Dimensions thin once more as two Patrons wage a proxy war for New York.",
    detail:
      "With a new Maelstrom approaching, the Amber Hand and the Sapphire Flame summon champions into the streets. Each combatant fights to complete their Patron's ritual at the Astral Gate—driven by contracts, vengeance, duty, or the promise of a single wish.",
  },
];

export const patrons: PatronProfile[] = [
  {
    id: "amber-hand",
    factionName: "The Amber Hand",
    entityTitle: "The Hidden King",
    alignment: "Subversion · Forgotten Spaces · Calculated Bargains",
    accentClass: "text-amber-600 dark:text-amber-300",
    borderClass:
      "border-amber-200 hover:border-amber-400 dark:border-amber-500/30 dark:hover:border-amber-400/60",
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    summary:
      "Rooted in the shadows and forgotten corners of the city, the Amber Hand favors patience, leverage, and quiet manipulation. Its cultists historically preached measured control over the Astral Gate—though every pact with the Hidden King carries a steep, unspoken price.",
    motives: [
      "Operates through whispered contracts, underground networks, and patient subversion.",
      "Promises transformation and upheaval to operatives willing to break the old order.",
      "Requires its champions to shatter the rival effigy so the Hidden King may step through the rift.",
    ],
  },
  {
    id: "sapphire-flame",
    factionName: "The Sapphire Flame",
    entityTitle: "The Archmother",
    alignment: "Relentless Will · Devouring Fire · Inevitable Order",
    accentClass: "text-[#2B66F0] dark:text-[#60A5FA]",
    borderClass:
      "border-blue-200 hover:border-[#2B66F0] dark:border-blue-500/30 dark:hover:border-blue-400/60",
    badgeClass:
      "border-blue-200 bg-blue-50 text-[#2B66F0] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
    summary:
      "Those who peered into the Sapphire Flame's domain beheld endless, consuming blue fire. Driven by an impatient, uncompromising hunger to enter reality, the Archmother demands obedience and frames her conquest as rightful dominion over a fractured city.",
    motives: [
      "Manifests as an intense, all-consuming arcane presence demanding total commitment.",
      "Attracts zealots, opportunists, and desperate souls seeking absolute power or protection.",
      "Pushes relentlessly down the avenues of Manhattan to burn away resistance before the convergence closes.",
    ],
  },
];

export const factions: FactionProfile[] = [
  {
    name: "Fairfax Industries",
    subtitle: "Occult Conglomerate & Arms Manufacturer",
    influence: "Military R&D · Spirit Munitions · Black Ops",
    description:
      "Led by Maximilian Fairfax, this sprawling industrial empire dominates the occult weapons trade. Behind respectable contracts and heavy-duty spirit engineering lie illicit black-ops subsidiaries like Eldritch Tactical Solutions and rampant spiritual-waste cover-ups.",
    notableTies: "McGinnis (Weapons R&D), Pocket (Fairfax heir)",
  },
  {
    name: "OSIC",
    subtitle: "Occult Security and Investigation Commission",
    influence: "Paranormal Law Enforcement · Containment",
    description:
      "A government-backed regulatory agency formed in the wake of the First Maelstrom. OSIC agents track rogue spellcasters, investigate supernatural felonies, and keep dangerous astral artifacts out of civilian hands—often walking a fine line between order and corruption.",
    notableTies: "Civic containment squads, arcane detectives, and compliance officers",
  },
  {
    name: "The Baxter Society",
    subtitle: "Secretive Occult Think-Tank",
    influence: "Dimensional Scholarship · Ancient Pacts",
    description:
      "Unlike profit-driven corporations or rigid bureaucrats, the Baxter Society operates in New York's quiet libraries and backrooms. Its members study the true mechanics of the Maelstrom, dimensional boundaries, and the hidden rules binding the Patrons.",
    notableTies: "Scholars, monster hunters, and independent occultists",
  },
  {
    name: "The Cursed Apple Underworld",
    subtitle: "Syndicates, Cults & Freelance Mercenaries",
    influence: "Soul Trafficking · Street Turf · Arcane Smuggling",
    description:
      "Where cosmic powers clash, street syndicates profit. From haunted speakeasies to soul-infused black markets, New York's criminal underworld trades forbidden relics, hires supernatural muscle, and brokers back-channel deals during the ritual.",
    notableTies: "Bartenders, mob enforcers, phantoms, and hired guns",
  },
];
