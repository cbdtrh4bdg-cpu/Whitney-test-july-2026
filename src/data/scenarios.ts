import type { TierId } from "./models";

// One-click, realistic setups for the playground. Each fills the prompt,
// attachments, reply length, model, conversation turns, and daily volume so a
// reader instantly sees a situation like their own. Token/cost figures stay
// illustrative.
export interface Scenario {
  id: string;
  label: string;
  icon: string;
  prompt: string;
  attachments: { kindId: string; sizeIndex: number }[];
  responseId: string;
  tierId: TierId;
  turns: number;
  runsPerDay: number;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "support",
    label: "Support bot",
    icon: "💬",
    prompt: "Answer the customer's question using our help center.",
    attachments: [{ kindId: "pdf", sizeIndex: 1 }],
    responseId: "standard",
    tierId: "haiku",
    turns: 4,
    runsPerDay: 2000,
  },
  {
    id: "summarize",
    label: "Summarize a report",
    icon: "📄",
    prompt: "Summarize this report and list the top risks for our team.",
    attachments: [{ kindId: "pdf", sizeIndex: 2 }],
    responseId: "detailed",
    tierId: "sonnet",
    turns: 1,
    runsPerDay: 50,
  },
  {
    id: "coding",
    label: "Coding agent",
    icon: "💻",
    prompt: "Implement this feature and get the failing tests passing.",
    attachments: [
      { kindId: "code", sizeIndex: 2 },
      { kindId: "code", sizeIndex: 1 },
    ],
    responseId: "long",
    tierId: "opus",
    turns: 12,
    runsPerDay: 20,
  },
  {
    id: "extract",
    label: "Data extraction",
    icon: "📊",
    prompt: "Extract each invoice's total, date, and vendor as JSON.",
    attachments: [{ kindId: "pdf", sizeIndex: 0 }],
    responseId: "brief",
    tierId: "haiku",
    turns: 1,
    runsPerDay: 8000,
  },
];
