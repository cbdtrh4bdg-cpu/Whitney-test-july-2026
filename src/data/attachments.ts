// Illustrative attachment types for the live playground. Token counts are rough
// stand-ins that show how different files add up — a page of prose, a big
// spreadsheet, and an image all cost very different amounts. Labelled as
// estimates in the UI.

export interface AttachmentSize {
  label: string;
  tokens: number;
}

export interface AttachmentKind {
  id: string;
  label: string;
  icon: string;
  /** Short note on what drives the token count. */
  note: string;
  sizes: AttachmentSize[];
}

export const ATTACHMENT_KINDS: AttachmentKind[] = [
  {
    id: "pdf",
    label: "PDF",
    icon: "📄",
    note: "text pages, ~600 tokens each",
    sizes: [
      { label: "1 page", tokens: 600 },
      { label: "10 pages", tokens: 6_000 },
      { label: "50 pages", tokens: 30_000 },
    ],
  },
  {
    id: "word",
    label: "Word doc",
    icon: "📝",
    note: "prose document",
    sizes: [
      { label: "Short", tokens: 900 },
      { label: "Report", tokens: 5_000 },
      { label: "Long", tokens: 18_000 },
    ],
  },
  {
    id: "excel",
    label: "Spreadsheet",
    icon: "📊",
    note: "rows of data add up fast",
    sizes: [
      { label: "Small", tokens: 1_500 },
      { label: "Medium", tokens: 10_000 },
      { label: "Large", tokens: 60_000 },
    ],
  },
  {
    id: "slides",
    label: "Slides",
    icon: "📽️",
    note: "presentation deck",
    sizes: [
      { label: "10 slides", tokens: 2_000 },
      { label: "30 slides", tokens: 6_000 },
      { label: "60 slides", tokens: 14_000 },
    ],
  },
  {
    id: "image",
    label: "Image",
    icon: "🖼️",
    note: "billed as vision tokens",
    sizes: [
      { label: "Low-res", tokens: 400 },
      { label: "High-res", tokens: 1_400 },
    ],
  },
  {
    id: "code",
    label: "Code file",
    icon: "💻",
    note: "source code",
    sizes: [
      { label: "Snippet", tokens: 500 },
      { label: "Module", tokens: 3_000 },
      { label: "Big file", tokens: 12_000 },
    ],
  },
];

export function kindById(id: string): AttachmentKind {
  const kind = ATTACHMENT_KINDS.find((k) => k.id === id);
  if (!kind) throw new Error(`Unknown attachment kind: ${id}`);
  return kind;
}

export interface ResponseLength {
  id: string;
  label: string;
  tokens: number;
  hint: string;
}

// How long the model's reply is — the driver of output cost, which is billed at
// a higher rate than input.
export const RESPONSE_LENGTHS: ResponseLength[] = [
  { id: "brief", label: "Brief", tokens: 150, hint: "a sentence or two" },
  { id: "standard", label: "Standard", tokens: 600, hint: "a few paragraphs" },
  { id: "detailed", label: "Detailed", tokens: 1_800, hint: "a full write-up" },
  { id: "long", label: "Long", tokens: 4_500, hint: "a long document" },
];
