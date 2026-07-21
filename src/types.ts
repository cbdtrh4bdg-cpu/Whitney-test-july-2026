// Core domain model for the status-match graph.

export type Category = "airline" | "hotel" | "car";

export interface Program {
  id: string;
  name: string;
  category: Category;
}

export interface Status {
  id: string;
  programId: string;
  name: string;
  /**
   * Rank within the program: higher = better. Top tier of a program has the
   * highest `tier` number among that program's statuses. Used to optimize for
   * "highest tier reached".
   */
  tier: number;
  /**
   * Whether this status can realistically be earned directly (flying/staying),
   * making it a valid starting point for a "fresh start" recommendation.
   * Most base and mid tiers are earnable; some top tiers are effectively only
   * reachable via matches/challenges.
   */
  earnable?: boolean;
}

export interface MatchEdge {
  /** Source status id — "if you hold this..." */
  from: string;
  /** Target status id — "...you can match to this." */
  to: string;
  /**
   * How hard the match is to obtain: 1 = instant/automatic, 5 = requires a
   * challenge (some qualifying activity within a window). Used to optimize for
   * "least effort".
   */
  effort: number;
  notes?: string;
  /** Where the match info came from (e.g. a FlyerTalk thread), for auditing. */
  source?: string;
}

export interface Dataset {
  programs: Program[];
  statuses: Status[];
  matches: MatchEdge[];
}
