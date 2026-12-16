/** What a contact message is about. Keys are what the form posts. */
export const contactReasons = {
  freelance: "Freelance project",
  "full-time": "Full-time role",
  other: "Something else",
} as const;

export type ContactReason = keyof typeof contactReasons;
