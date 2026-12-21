// Fill in the GitHub and Live Demo URLs when ready. Empty links stay hidden.
export const projects = {
  nemopulse: {
    githubUrl: "",
    liveDemoUrl: "",
    title: "NemoPulse · AI personal finance assistant",
    details: [
      "I built the mobile app with React Native, Expo and TypeScript. It keeps expense records on the device, so you can log a purchase and check your budget without waiting for a server.",
      "You can dictate a purchase or scan a receipt. The app counts the recorded expense against your budget.",
      "The Python service uses FastAPI for cash-flow simulations. You can try a change in spending and see how it would affect your projected balance.",
    ],
  },
  postlens: {
    githubUrl: "",
    liveDemoUrl: "",
    title: "LinkedIn Automation (PostLens) · C2C recruiter outreach",
    details: [
      "I paired a Python command-line tool with a Flask API. Playwright collects LinkedIn posts from the past 24 hours for US Corp-to-Corp (C2C) contract roles.",
      "The filters drop spam, listings outside the US and posts from bench marketers advertising available candidates. PostLens then extracts recruiter contact details and job keywords from the remaining posts.",
      "I use Groq or Gemini to adapt a résumé to the job and draft an email to the recruiter. Gmail SMTP sends the message. The pipeline checks the inbox over IMAP and pulls replies back into PostLens.",
    ],
  },
};
