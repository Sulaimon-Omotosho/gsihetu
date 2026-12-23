export type WordCategory =
  | "Climate & Transition"
  | "Energy Leadership"
  | "Dispatches";

export interface WordPost {
  id: string;
  slug: string;
  topic: string;
  date: string;
  author: string;
  summary: string;
  category: WordCategory;
  readTime: string;
  imageSrc: string;
  imageAlt: string;
  pullQuote: string;
  pullQuoteAttribution: string;
  paragraphs: string[];
  citation: string;
  archiveRef: string;
}

export const WORD_POSTS: WordPost[] = [
  {
    id: "word-1",
    slug: "quest-for-green-realism",
    topic: "Why climate realism starts with grid arithmetic",
    date: "Pending date",
    author: "Dr. Godswill Sunday Ihetu",
    summary:
      "Draft dispatch — replace with a verified essay excerpt on balancing decarbonization targets, baseload reliability, and financing in emerging economies.",
    category: "Climate & Transition",
    readTime: "6 min read",
    imageSrc: "/assets/image1.jpg",
    imageAlt: "Editorial frame for Quest for Green dispatch",
    pullQuote:
      "Transition targets only hold public trust when they survive contact with load curves, transmission losses, and real capital costs.",
    pullQuoteAttribution: "Quest for Green · Draft Notes",
    paragraphs: [
      "Policy communiques often treat energy transition as a simple substitution table: retire one fuel, commission another, and announce the milestone. Anyone who has watched a regional feeder trip during peak demand knows the ledger is less forgiving.",
      "In developing economies, decarbonization cannot be separated from electrification. A household without reliable power does not experience abstraction; it experiences stalled clinics, spoiled inventory, and lost hours of study.",
      "This draft slot is reserved for verified generation metrics, reserve-margin notes, and financing comparisons from the final Quest for Green manuscript.",
    ],
    citation:
      "Ihetu, G. S. (Draft). Why climate realism starts with grid arithmetic. GSIhetu Words Archive. [Insert final publication date and URL].",
    archiveRef: "WRD-01",
  },
  {
    id: "word-2",
    slug: "institutional-memory-in-energy",
    topic: "Institutional memory outlasts every headline cycle",
    date: "Pending date",
    author: "Dr. Godswill Sunday Ihetu",
    summary:
      "Draft dispatch — notes on documented processes, maintenance discipline, and why verifiable records matter more than retrospective commentary.",
    category: "Energy Leadership",
    readTime: "5 min read",
    imageSrc: "/assets/image2.jpg",
    imageAlt: "Editorial frame for energy leadership essay",
    pullQuote:
      "When institutional memory is neglected, every incoming leadership team is forced to re-learn preventable mistakes at public expense.",
    pullQuoteAttribution: "Energy Leadership · Draft Notes",
    paragraphs: [
      "Executive tenures are finite, but pipelines, terminals, and regulatory precedents stay in service for decades. Continuity depends on what survives handovers in writing.",
      "Too often public debate reduces complex sector history to personalities rather than filings, board decisions, and maintenance schedules.",
      "Replace these draft paragraphs with confirmed tenure dates, public filings, and primary citations once editorial review is complete.",
    ],
    citation:
      "Ihetu, G. S. (Draft). Institutional memory outlasts every headline cycle. GSIhetu Words Archive. [Insert final publication date and URL].",
    archiveRef: "WRD-02",
  },
  {
    id: "word-3",
    slug: "transition-fuels-and-stewardship",
    topic: "Sequencing transition fuels without losing the decade",
    date: "Pending date",
    author: "Dr. Godswill Sunday Ihetu",
    summary:
      "Draft dispatch — exploring practical gas-to-renewables bridges, industrial demand, and policy sequencing ahead of full manuscript citations.",
    category: "Climate & Transition",
    readTime: "7 min read",
    imageSrc: "/assets/image4.jpg",
    imageAlt: "Editorial frame for transition fuels posting",
    pullQuote:
      "Pragmatic sequencing is not an excuse for delay; it is the discipline required to keep coalitions intact long enough to build.",
    pullQuoteAttribution: "Climate Policy · Draft Notes",
    paragraphs: [
      "Sequencing is the hardest honest conversation in climate strategy. Capital markets reward crisp slogans, yet physical grids demand firming capacity while variable generation scales.",
      "For industrial corridors, transitional gas and targeted efficiency upgrades can lower emissions intensity immediately while grid storage and interconnects mature.",
      "Attach verified policy documents, emission-factor notes, and roundtable references before publishing this essay live.",
    ],
    citation:
      "Ihetu, G. S. (Draft). Sequencing transition fuels without losing the decade. GSIhetu Words Archive. [Insert final publication date and URL].",
    archiveRef: "WRD-03",
  },
  {
    id: "word-4",
    slug: "notes-for-young-engineers",
    topic: "What field rotations teach before any title arrives",
    date: "Pending date",
    author: "Dr. Godswill Sunday Ihetu",
    summary:
      "Draft dispatch — reflections for students and early-career analysts on calibrating assumptions, reading primary filings, and owning outcomes.",
    category: "Dispatches",
    readTime: "4 min read",
    imageSrc: "/assets/image5.jpg",
    imageAlt: "Editorial frame for public dispatch",
    pullQuote:
      "Titles change the room you enter, but habits formed on the floor determine whether you can be trusted once the doors close.",
    pullQuoteAttribution: "Dispatches · Draft Notes",
    paragraphs: [
      "Early technical rotations strip away theatrical certainty. You learn quickly which assumptions were copied from older decks and which ones were actually tested.",
      "For younger analysts entering energy and climate work, the most durable edge is primary literacy: reading original tables, noting revisions, and stating uncertainty plainly.",
      "Update this posting with verified lecture dates, Q&A notes, or companion reading links as they are archived.",
    ],
    citation:
      "Ihetu, G. S. (Draft). What field rotations teach before any title arrives. GSIhetu Words Archive. [Insert final publication date and URL].",
    archiveRef: "WRD-04",
  },
];

export function getWordPostBySlug(slug: string): WordPost | undefined {
  return WORD_POSTS.find((post) => post.slug === slug);
}

export function getNextWordPost(slug: string): WordPost {
  const idx = WORD_POSTS.findIndex((post) => post.slug === slug);
  if (idx === -1) return WORD_POSTS[0];
  return WORD_POSTS[(idx + 1) % WORD_POSTS.length];
}
