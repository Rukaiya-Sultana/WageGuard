export function advisorSettings() {
  const key = process.env.ADVISOR_API_KEY?.trim();
  const model = process.env.ADVISOR_MODEL?.trim();
  if (!key || !model) return null;
  try {
    const base = new URL(process.env.ADVISOR_BASE_URL?.trim() || "https://api.openai.com/v1");
    if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) return null;
    const endpoint = base.href.replace(/\/$/, "") + "/chat/completions";
    return { key, model, endpoint };
  } catch { return null; }
}
