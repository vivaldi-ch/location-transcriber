export default () => ({
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    // The model can be defined here and overridden by an environment variable if needed.
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  },
  // Future configurations can be added here
  // e.g., database: { host: process.env.DB_HOST, ... }
});
