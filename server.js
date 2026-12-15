const express = require("express");

const app = express();
app.use(express.json({ limit: "32kb" }));

app.get("/", (req, res) => {
  res.json({
    name: "RAJAN AI Backend",
    status: "running",
    endpoints: ["/health", "/api/chat"]
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "rajan-ai-backend" });
});

app.post("/api/chat", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!message) return res.status(400).json({ error: "Please provide a message." });
  if (message.length > 4000) return res.status(413).json({ error: "Message is too long." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AI service is not configured. Add OPENAI_API_KEY to the server environment."
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are RAJAN AI, a helpful assistant. Reply clearly in the user's language. Never claim to control the user's device unless an integration confirms it."
          },
          { role: "user", content: message }
        ]
      }),
      signal: controller.signal
    });

    if (!upstream.ok) {
      console.error("AI provider status:", upstream.status);
      return res.status(502).json({ error: "The AI service could not complete the request." });
    }

    const data = await upstream.json();
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({ error: "The AI service returned an empty reply." });
    }
    return res.json({ reply: reply.trim() });
  } catch (error) {
    if (error.name === "AbortError") {
      return res.status(504).json({ error: "The AI request timed out. Please try again." });
    }
    console.error("Chat request failed:", error.message);
    return res.status(502).json({ error: "Unable to reach the AI service." });
  } finally {
    clearTimeout(timeout);
  }
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON body." });
  }
  console.error("Server error:", err.message);
  return res.status(500).json({ error: "Internal server error." });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`RAJAN AI Backend listening on port ${PORT}`));
