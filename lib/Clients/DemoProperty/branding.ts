export const templateBranding = {
  name: "DEMO HOTEL",
  subtitle: "PORTFOLIO DEMO",
  tagline: "A synthetic property for demonstrating the guest-assistant architecture.",

  logo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 96'%3E%3Crect width='320' height='96' rx='20' fill='%234f46e5'/%3E%3Ctext x='160' y='60' text-anchor='middle' font-family='Arial,sans-serif' font-size='30' font-weight='700' fill='white'%3EDEMO HOTEL%3C/text%3E%3C/svg%3E",
  background: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Cdefs%3E%3CradialGradient id='g'%3E%3Cstop stop-color='%23c7d2fe'/%3E%3Cstop offset='1' stop-color='%23eef2ff'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='1200' height='800' fill='url(%23g)'/%3E%3C/svg%3E",

  assistantName: "Demo Assistant",

  introTitle: {
    en: "Welcome to Demo Hotel.",
    el: "Welcome to Demo Hotel.",
  },

  introText: {
    en: "Ask about your stay, local recommendations, directions, or useful guest information.",
    el: "Ask about your stay, local recommendations, directions, or useful guest information.",
  },

  footer: {
    en: "This is a synthetic demonstration property.",
    el: "Αυτό είναι ένα συνθετικό property επίδειξης.",
  },

  initialMessage: {
    en: "Hello! How can I help you today?\n\nThis demo contains synthetic guest information and recommendation data.",
    el: "Γεια σας! Πώς μπορώ να βοηθήσω;\n\nΑυτό το demo περιέχει συνθετικά δεδομένα επισκέπτη και προτάσεων.",
  },
} as const;
