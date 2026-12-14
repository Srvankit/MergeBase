export const navigation = [
  ["Discover", "discover"],
  ["Bounties", "bounties"],
  ["Learn", "learn"],
  ["Talent", "talent"],
  ["For Companies", "companies"],
] as const;
export const footerLinks = {
  Product: navigation.slice(0, 3),
  Developers: [
    ["How it works", "workflow"],
    ["Competition modes", "modes"],
    ["FAQ", "faq"],
  ],
  Company: [...navigation.slice(3), ["Roadmap", "roadmap"]],
} as const;
