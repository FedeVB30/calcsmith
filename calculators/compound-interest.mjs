export default {
  slug: "compound-interest-calculator",
  category: "money",
  title: "Compound Interest Calculator — Growth Over Time",
  h1: "Compound Interest Calculator",
  description: "See how an investment grows with compound interest: final balance, total interest earned, and growth multiple. Free calculator.",
  intro: "Enter a starting amount, an annual rate and a time span to see what compounding does.",
  fields: [
    { id: "principal", label: "Starting amount", type: "number", min: 0, placeholder: "1000", default: 1000, step: "any" },
    { id: "rate", label: "Annual interest rate", type: "number", min: 0, placeholder: "8", default: 8, step: "any", unit: "%" },
    { id: "years", label: "Years", type: "number", min: 0, max: 100, placeholder: "10", default: 10, step: "any" },
    {
      id: "freq", label: "Compounding frequency", type: "select", default: "12",
      options: [
        { value: "1", label: "Yearly" },
        { value: "12", label: "Monthly" },
        { value: "365", label: "Daily" },
      ],
    },
  ],
  compute(v) {
    if (v.principal == null || v.rate == null || v.years == null) return [];
    const n = parseFloat(v.freq);
    const final = v.principal * Math.pow(1 + v.rate / 100 / n, n * v.years);
    const interest = final - v.principal;
    return [
      { label: "Final balance", value: final, format: "currency" },
      { label: "Total interest earned", value: interest, format: "currency" },
      { label: "Growth multiple", value: v.principal > 0 ? final / v.principal : 0, hint: "How many times your starting amount you end up with." },
    ];
  },
  explanation: [
    "Compound interest means you earn interest on your interest. The formula is A = P × (1 + r/n)^(n×t), where P is the starting amount, r the annual rate, n how many times per year interest compounds, and t the years.",
    "More frequent compounding grows slightly faster: 8% compounded monthly ends higher than 8% compounded yearly, because each month's interest starts earning interest of its own.",
  ],
  faqs: [
    { q: "What's the difference between simple and compound interest?", a: "Simple interest is only paid on the original amount. Compound interest is paid on the original amount plus all interest already earned, which is why it accelerates over time." },
    { q: "What is the rule of 72?", a: "A quick estimate of doubling time: divide 72 by the annual rate. At 8% a year, money doubles roughly every 9 years." },
    { q: "Does this include monthly contributions?", a: "No — this calculator models a single lump sum. Regular contributions grow faster; that needs a savings-with-contributions calculator." },
  ],
};
