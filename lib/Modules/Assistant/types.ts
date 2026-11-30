export type ChatChip = {
  label: string;
  value: string;
};

export type AssistantAction = {
  label: string;
  value: string;
};

export type AssistantMessage = {
  role: "user" | "assistant";
  text: string;
  actions?: AssistantAction[];
};

export type RecommendationContext = string | null;
