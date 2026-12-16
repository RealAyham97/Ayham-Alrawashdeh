// Contact email and phone are intentionally NOT stored here. Messages are
// delivered through the /contact form, whose recipient lives in the
// CONTACT_EMAIL environment variable (see .env.example). The CV at resumeUrl
// is public and does list both.
export const profile = {
  name: "Aiham AlRawashdeh",
  role: "Full-Stack Developer & Digital Marketer",
  location: "Amman, Jordan",
  timezone: "Asia/Amman" as const,
  pitch: "I spot what's broken, then I build what fixes it.",
  availability:
    "Open to freelance projects and full-time roles in data, web development, and digital marketing. In Amman or remote.",
  resumeUrl: "/Ayham_AlRawashdeh_CV.pdf",
  socials: {
    linkedin: "https://www.linkedin.com/in/ayham-alrawashdeh",
  },
} as const;
