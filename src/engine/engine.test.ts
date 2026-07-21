import { describe, it, expect } from "vitest";
import { StatusGraph } from "./graph";
import {
  claimableNow,
  freshStartRecommendations,
} from "./recommend";
import type { Dataset } from "../types";
import seed from "../data/seed.json";

const dataset = seed as unknown as Dataset;

/** A tiny, fully-controlled graph for deterministic assertions. */
const mini: Dataset = {
  programs: [
    { id: "air", name: "Air", category: "airline" },
    { id: "car", name: "Car", category: "car" },
    { id: "hotel", name: "Hotel", category: "hotel" },
  ],
  statuses: [
    { id: "air-1", programId: "air", name: "Air Base", tier: 1, earnable: true },
    { id: "air-2", programId: "air", name: "Air Top", tier: 2, earnable: true },
    { id: "car-top", programId: "car", name: "Car Top", tier: 3, earnable: false },
    { id: "hotel-top", programId: "hotel", name: "Hotel Top", tier: 4, earnable: false },
    { id: "lonely", programId: "hotel", name: "Lonely", tier: 1, earnable: true },
  ],
  matches: [
    { from: "air-2", to: "car-top", effort: 1 },
    { from: "car-top", to: "hotel-top", effort: 2 },
    // A cheaper-but-shorter alternate route into car-top to test min-effort.
    { from: "air-1", to: "car-top", effort: 5 },
  ],
};

describe("StatusGraph.reachFrom", () => {
  it("finds the minimum-effort path when multiple routes exist", () => {
    const g = new StatusGraph(mini);
    const reach = g.reachFrom(["air-1", "air-2"]);
    const car = reach.get("car-top");
    expect(car).toBeDefined();
    // air-2 -> car-top (effort 1) beats air-1 -> car-top (effort 5).
    expect(car!.totalEffort).toBe(1);
    expect(car!.path.map((p) => p.to)).toEqual(["car-top"]);
  });

  it("reconstructs multi-hop paths and accumulates effort", () => {
    const g = new StatusGraph(mini);
    const reach = g.reachFrom(["air-2"]);
    const hotel = reach.get("hotel-top");
    expect(hotel).toBeDefined();
    // air-2 -> car-top (1) -> hotel-top (2) = 3
    expect(hotel!.totalEffort).toBe(3);
    expect(hotel!.path.map((p) => p.to)).toEqual(["car-top", "hotel-top"]);
  });

  it("ignores edges referencing unknown statuses", () => {
    const g = new StatusGraph({
      ...mini,
      matches: [...mini.matches, { from: "air-2", to: "ghost", effort: 1 }],
    });
    const reach = g.reachFrom(["air-2"]);
    expect(reach.has("ghost")).toBe(false);
  });
});

describe("claimableNow", () => {
  it("excludes held statuses and ranks by highest tier then least effort", () => {
    const results = claimableNow(mini, ["air-2"]);
    const ids = results.map((r) => r.status.id);
    expect(ids).not.toContain("air-2");
    // hotel-top (tier 4) should rank above car-top (tier 3).
    expect(ids).toEqual(["hotel-top", "car-top"]);
  });

  it("returns claimable matches from real seed data", () => {
    const results = claimableNow(dataset, ["aa-exec-platinum"]);
    const ids = results.map((r) => r.status.id);
    expect(ids).toContain("hz-presidents-circle");
    expect(ids).toContain("mar-platinum");
  });
});

describe("freshStartRecommendations", () => {
  it("skips dead-end and non-earnable starts", () => {
    const recs = freshStartRecommendations(mini);
    const startIds = recs.map((r) => r.start.id);
    expect(startIds).not.toContain("lonely"); // earnable but cascades nowhere
    expect(startIds).not.toContain("car-top"); // not earnable
    expect(startIds).toContain("air-2");
  });

  it("ranks the widest-cascading start first on real seed data", () => {
    const recs = freshStartRecommendations(dataset);
    expect(recs.length).toBeGreaterThan(0);
    // The top recommendation should reach multiple programs and carry a
    // positive score.
    expect(recs[0].programsReached).toBeGreaterThanOrEqual(2);
    expect(recs[0].score).toBeGreaterThan(0);
    // Scores must be sorted descending.
    for (let i = 1; i < recs.length; i++) {
      expect(recs[i - 1].score).toBeGreaterThanOrEqual(recs[i].score);
    }
  });
});
