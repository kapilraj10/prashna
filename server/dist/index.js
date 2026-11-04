import { createApp } from "./app.js";
const port = Number(process.env.PORT ?? 3001);
if (!process.env.GEMINI_API_KEY) {
    console.warn("Warning: GEMINI_API_KEY is not set. Page extraction will fail until you add it to .env.");
}
createApp().listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
