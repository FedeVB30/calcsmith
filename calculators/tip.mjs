export default {
  slug: "tip-calculator",
  category: "everyday",
  title: "Tip Calculator — Tip Amount & Split the Bill",
  h1: "Tip Calculator",
  description: "Calculate the tip and total bill, and split it between any number of people. Free and instant.",
  intro: "Work out the tip, the total, and how much each person pays.",
  fields: [
    { id: "bill", label: "Bill amount", type: "number", min: 0, placeholder: "80", default: 80, step: "any" },
    { id: "pct", label: "Tip percentage", type: "number", min: 0, max: 100, placeholder: "15", default: 15, step: "any", unit: "%" },
    { id: "people", label: "Split between", type: "number", min: 1, step: 1, default: 1, unit: "people" },
  ],
  compute(v) {
    if (v.bill == null || v.pct == null || v.people == null || v.people < 1) return [];
    const tip = v.bill * v.pct / 100;
    const total = v.bill + tip;
    const rows = [
      { label: "Tip", value: tip, format: "currency" },
      { label: "Total with tip", value: total, format: "currency" },
    ];
    if (v.people > 1) rows.push({ label: `Each of ${Math.floor(v.people)} people pays`, value: total / Math.floor(v.people), format: "currency" });
    return rows;
  },
  explanation: [
    "The tip is the bill multiplied by the tip percentage. The total is the bill plus the tip, and splitting divides that total equally.",
  ],
  faqs: [
    { q: "What is a standard tip?", a: "In the US, 15–20% is common for table service. Other countries vary widely — in many places 10% or rounding up is the norm, and in some, tipping isn't expected at all." },
    { q: "Do I tip on the pre-tax or post-tax amount?", a: "Etiquette guides usually say pre-tax, but many people simply tip on the total. The difference is small; use whichever amount you enter as the bill." },
  ],
};
