
export default {
  async fetch(request, env) {
    const cors = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "https://rj542811-bot.github.io",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method === "GET") {
      return new Response(JSON.stringify({
        name: "KRAIZEN AI",
        status: "Backend ready"
      }), { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    if (!env.OPENAI_API_KEY) {
      return new Response(JSON.stringify({
        error: "AI key is not configured yet."
      }), { status: 503, headers: cors });
    }

    try {
      const body = await request.json();
      const message = String(body.message || "").trim();

      if (!message || message.length > 3000) {
        return new Response(JSON.stringify({
          error: "Message is empty or too long."
        }), { status: 400, headers: cors });
      }

      const ai = await fetch(
        "https://api.openai.com/v1/responses",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: env.OPENAI_MODEL || "gpt-6",
            input: message,
            instructions:
              "You are KRAIZEN AI, a helpful educational assistant. " +
              "Explain things clearly, accurately and safely.",
            max_output_tokens: 700
          })
        }
      );

      const data = await ai.json();

      if (!ai.ok) {
        return new Response(JSON.stringify({
          error: "AI service request failed."
        }), { status: 502, headers: cors });
      }

      const answer = (data.output || [])
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n");

      return new Response(JSON.stringify({ answer }), {
        headers: cors
      });

    } catch {
      return new Response(JSON.stringify({
        error: "Something went wrong."
      }), { status: 500, headers: cors });
    }
  }
};
