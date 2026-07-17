// Example calculator. Copy this file to create your own — see docs/adding-a-calculator.md
export default {
  slug: "percentage-calculator",
  category: "everyday",
  title: "Percentage Calculator — What is X% of Y? (Free, Instant)",
  h1: "Percentage Calculator",
  description: "Free percentage calculator: find X% of a number, what percent X is of Y, and percentage change. Instant results, no signup.",
  intro: "Find X% of a number, what percent one number is of another, or the change between two values.",
  fields: [
    {
      id: "mode", label: "What do you want to know?", type: "select", default: "of",
      options: [
        { value: "of", label: "What is X% of Y?" },
        { value: "is", label: "X is what percent of Y?" },
        { value: "change", label: "Percentage change from X to Y" },
      ],
    },
    { id: "x", label: "X", type: "number", placeholder: "25", default: 25, step: "any" },
    { id: "y", label: "Y", type: "number", placeholder: "200", default: 200, step: "any" },
  ],
  compute(v) {
    if (v.x == null || v.y == null) return [];
    if (v.mode === "of") {
      return [
        { label: `${v.x}% of ${v.y}`, value: v.x / 100 * v.y },
        { label: "Formula", value: `${v.x} ÷ 100 × ${v.y}` },
      ];
    }
    if (v.mode === "is") {
      if (v.y === 0) return [{ label: "Result", value: "Y can't be zero" }];
      return [
        { label: `${v.x} as a percent of ${v.y}`, value: v.x / v.y, format: "percent" },
        { label: "Formula", value: `${v.x} ÷ ${v.y} × 100` },
      ];
    }
    if (v.x === 0) return [{ label: "Result", value: "X can't be zero for percentage change" }];
    const change = (v.y - v.x) / Math.abs(v.x);
    return [
      { label: `Change from ${v.x} to ${v.y}`, value: change, format: "percent" },
      { label: "Absolute change", value: v.y - v.x },
    ];
  },
  explanation: [
    "To find X% of a number, divide X by 100 and multiply by the number. For example, 25% of 200 is 25 ÷ 100 × 200 = 50.",
    "To find what percent X is of Y, divide X by Y and multiply by 100. Percentage change compares an old and a new value: (new − old) ÷ |old| × 100.",
  ],
  faqs: [
    { q: "How do I calculate a percentage without a calculator?", a: "Divide the percentage by 100 and multiply. A shortcut: 10% is the number with the decimal point moved one place left; 5% is half of that; 1% is two places left." },
    { q: "Can percentage change be more than 100%?", a: "Yes. Going from 50 to 150 is a 200% increase. Anything more than doubling is an increase above 100%." },
  ],
};
