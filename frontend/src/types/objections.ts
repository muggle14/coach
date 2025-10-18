import { ToneType } from "./draft";
import { LensType } from "./nudges";

export interface ObjectionRebuttal {
  tone: ToneType;
  text: string;
  lens: LensType;
  rationale: string;
}

export interface Objection {
  id: string;
  label: string;
  rebuttals: ObjectionRebuttal[];
}

export const COMMON_OBJECTIONS: Objection[] = [
  {
    id: "too-soon",
    label: "Too soon",
    rebuttals: [
      {
        tone: "Direct",
        text: "I understand the timing feels early. The data shows we're at an inflection point where waiting could cost us more. Can we discuss the specific metrics that would help you feel ready?",
        lens: "Manager",
        rationale: "Frames urgency with data, invites collaboration",
      },
      {
        tone: "Diplomatic",
        text: "I appreciate your caution about timing. I've been tracking a few indicators that suggest now might actually be ideal. Would it help if I walked you through what I'm seeing?",
        lens: "Empathy",
        rationale: "Acknowledges concern, offers to inform rather than convince",
      },
      {
        tone: "Data-led",
        text: "Based on the current trajectory, waiting another quarter would put us 3 months behind competitors. Here's the comparison timeline showing the opportunity cost of delay.",
        lens: "Compliance",
        rationale: "Quantifies the risk of waiting with concrete evidence",
      },
    ],
  },
  {
    id: "no-capacity",
    label: "No capacity",
    rebuttals: [
      {
        tone: "Direct",
        text: "I hear that. What if we scoped this to just the core deliverable? That would cut the effort by 60% and still solve the main problem.",
        lens: "Manager",
        rationale: "Proposes immediate solution with clear tradeoff",
      },
      {
        tone: "Diplomatic",
        text: "That makes sense—everyone's stretched. I've been thinking about how to make this lighter lift. Could we explore what the minimum viable version would look like?",
        lens: "Empathy",
        rationale: "Validates constraint, invites creative problem-solving",
      },
      {
        tone: "Data-led",
        text: "I mapped out the resource requirements. If we defer Items X and Y, this becomes a 2-week effort instead of 6 weeks, while still delivering 80% of the value.",
        lens: "Manager",
        rationale: "Shows concrete analysis and offers optimized path",
      },
    ],
  },
  {
    id: "not-priority",
    label: "Not a priority",
    rebuttals: [
      {
        tone: "Direct",
        text: "I understand there are competing priorities. This directly impacts our Q2 target for customer retention. How does that stack up against the other initiatives?",
        lens: "Manager",
        rationale: "Connects to explicit organizational goal",
      },
      {
        tone: "Diplomatic",
        text: "That's fair—I know we're juggling a lot. I'd love to understand what you see as the top priorities so I can see where this fits or if we should table it.",
        lens: "Empathy",
        rationale: "Seeks to understand rather than argue",
      },
      {
        tone: "Data-led",
        text: "The ROI analysis shows this would generate $X in value, which is higher than 3 of the 5 current priorities. Here's the comparison breakdown.",
        lens: "Compliance",
        rationale: "Provides objective prioritization framework",
      },
    ],
  },
  {
    id: "need-data",
    label: "Need more data",
    rebuttals: [
      {
        tone: "Direct",
        text: "Happy to get you more data. What specific metrics or evidence would help you make a decision? I can have that ready by tomorrow.",
        lens: "Manager",
        rationale: "Shows willingness while clarifying requirements",
      },
      {
        tone: "Diplomatic",
        text: "That's a reasonable ask. I want to make sure I'm getting you the right information. What questions are you trying to answer?",
        lens: "Empathy",
        rationale: "Collaborates on finding the right evidence",
      },
      {
        tone: "Data-led",
        text: "I have user research (n=200), A/B test results, and competitive benchmarks. Which of these would be most valuable, or is there something else you'd like to see?",
        lens: "Compliance",
        rationale: "Demonstrates thoroughness, offers options",
      },
    ],
  },
  {
    id: "costs-too-much",
    label: "Costs too much",
    rebuttals: [
      {
        tone: "Direct",
        text: "Let's look at the cost-benefit. The upfront investment is $X, but it prevents $Y in losses and generates $Z in new revenue. Net positive in 6 months.",
        lens: "Manager",
        rationale: "Reframes as investment with clear payback",
      },
      {
        tone: "Diplomatic",
        text: "I hear you—the cost is real. I've been thinking about whether there's a phased approach that spreads the investment over time. Would that help?",
        lens: "Empathy",
        rationale: "Acknowledges concern, offers flexible alternative",
      },
      {
        tone: "Data-led",
        text: "The total cost is $X, but the opportunity cost of not doing this is $Y annually based on current inefficiency metrics. Here's the full financial model.",
        lens: "Compliance",
        rationale: "Provides comprehensive cost analysis",
      },
    ],
  },
  {
    id: "already-tried",
    label: "Already tried that",
    rebuttals: [
      {
        tone: "Direct",
        text: "You're right—the previous attempt didn't work. Here's what's different now: [specific change]. That's why I think this time will succeed.",
        lens: "Manager",
        rationale: "Acknowledges history, highlights key differentiator",
      },
      {
        tone: "Diplomatic",
        text: "I remember that too. I've been curious about what made it fail last time. Do you think the conditions are different enough now, or should we approach it differently?",
        lens: "Empathy",
        rationale: "Invites reflection without dismissing past experience",
      },
      {
        tone: "Data-led",
        text: "The 2022 attempt failed due to X and Y constraints. Those have since changed: [data points]. Success probability is now 78% vs. 34% then.",
        lens: "Compliance",
        rationale: "Analyzes past failure, quantifies improved odds",
      },
    ],
  },
];
