// The two PDF resumes you can upload from the dashboard.
export const RESUME_SLOTS = [
  { id: "resume_security", label: "Cybersecurity resume" },
  { id: "resume_web", label: "Web & software resume" }
];
// A Firestore record holds at most 1 MB, and a file grows by a third when stored.
export const MAX_RESUME_BYTES = 700 * 1024;
