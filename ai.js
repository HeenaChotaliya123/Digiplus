// ─── AI Integration (Google Gemini) ────────────────────────────────────────

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

/**
 * Analyze a support ticket using Gemini AI.
 * Falls back to rule-based analysis if no API key is set.
 *
 * @param {Object} ticket - The ticket object
 * @param {Array}  kbArticles - Matched KB articles for context
 * @returns {Promise<Object>} { summary, priority, steps, sentiment, confidence }
 */
async function analyzeTicket(ticket, kbArticles = []) {
  const apiKey = localStorage.getItem("gemini_api_key") || "";

  if (!apiKey) {
    return fallbackAnalysis(ticket, kbArticles);
  }

  const kbContext =
    kbArticles.length > 0
      ? kbArticles
          .map(
            a =>
              `KB ${a.id} [${a.category}] "${a.title}": ${a.solution}`
          )
          .join("\n")
      : "No directly matching KB articles found.";

  const prompt = `You are a helpful IT support desk AI assistant. Analyze the following support ticket and provide a structured response.

TICKET DETAILS:
- Title: ${ticket.title}
- Category: ${ticket.category}
- Priority (user-reported): ${ticket.priority}
- Description: ${ticket.description}

RELEVANT KNOWLEDGE BASE ARTICLES:
${kbContext}

Respond ONLY with a valid JSON object in this exact structure (no markdown, no extra text):
{
  "summary": "One sentence summary of the issue",
  "suggestedPriority": "Low|Medium|High|Critical",
  "sentiment": "Frustrated|Neutral|Urgent|Confused",
  "confidence": 85,
  "rootCause": "Brief likely root cause",
  "steps": [
    "Step 1: ...",
    "Step 2: ...",
    "Step 3: ..."
  ],
  "preventionTip": "One tip to prevent this issue in future"
}`;

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 512,
          responseMimeType: "application/json"
        }
      })
    });

    if (!res.ok) {
      const err = await res.json();
      const msg = err?.error?.message || `HTTP ${res.status}`;
      throw new Error(msg);
    }

    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(raw.trim());
    return { ...parsed, source: "gemini" };
  } catch (err) {
    console.warn("Gemini API error, using fallback:", err.message);
    const result = fallbackAnalysis(ticket, kbArticles);
    result.apiError = err.message;
    return result;
  }
}

/**
 * Rule-based fallback analysis when no API key is provided.
 */
function fallbackAnalysis(ticket, kbArticles) {
  const desc = (ticket.title + " " + ticket.description).toLowerCase();

  // Determine sentiment
  const urgentWords = ["urgent", "asap", "critical", "immediately", "down", "broken", "cannot work"];
  const frustratedWords = ["frustrated", "annoying", "again", "still not", "ridiculous"];
  let sentiment = "Neutral";
  if (urgentWords.some(w => desc.includes(w))) sentiment = "Urgent";
  else if (frustratedWords.some(w => desc.includes(w))) sentiment = "Frustrated";

  // Determine suggested priority
  let suggestedPriority = ticket.priority;
  if (ticket.category === "Security" || desc.includes("virus") || desc.includes("data loss"))
    suggestedPriority = "Critical";
  else if (desc.includes("cannot") || desc.includes("not working") || desc.includes("urgent"))
    suggestedPriority = "High";

  // Build resolution steps from KB or generic
  let steps = [];
  let rootCause = "Unable to determine root cause without AI analysis.";
  let preventionTip = "Regularly update software and maintain backups.";

  if (kbArticles.length > 0) {
    const top = kbArticles[0];
    steps = top.solution
      .split(/\d+\.\s+/)
      .map(s => s.replace(/\.$/, "").trim())
      .filter(Boolean)
      .map((s, i) => `Step ${i + 1}: ${s}`);
    rootCause = `Likely related to: ${top.title}`;
    preventionTip = `Refer to KB article ${top.id} for prevention tips.`;
  } else {
    steps = [
      "Step 1: Gather more details about the issue (screenshots, error messages).",
      "Step 2: Try restarting the affected system or application.",
      "Step 3: Check if the issue affects other users.",
      "Step 4: Escalate to senior support if unresolved."
    ];
  }

  return {
    summary: `User reported: "${ticket.title}". Category: ${ticket.category}. Requires ${suggestedPriority.toLowerCase()} attention.`,
    suggestedPriority,
    sentiment,
    confidence: kbArticles.length > 0 ? 70 : 40,
    rootCause,
    steps,
    preventionTip,
    source: "fallback"
  };
}
