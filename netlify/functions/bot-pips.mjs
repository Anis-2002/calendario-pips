// Proxy tra il sito Calendario Pips e il bot Telegram su Render.
//
// Perché passare da qui invece di chiamare il bot direttamente dal browser:
// 1. il token resta in una variabile d'ambiente Netlify, non nel JavaScript pubblico
// 2. il CORS lo gestisce Netlify, non serve configurare niente lato Render
//
// Variabili d'ambiente da impostare su Netlify (Site configuration → Environment variables):
//   BOT_API_URL    es. https://il-tuo-bot.onrender.com   (senza slash finale)
//   BOT_API_TOKEN  lo stesso valore di CALENDAR_API_TOKEN su Render

export default async (req) => {
  const base = process.env.BOT_API_URL;
  const token = process.env.BOT_API_TOKEN;

  if (!base || !token) {
    return Response.json(
      { error: "Configurazione incompleta: mancano BOT_API_URL o BOT_API_TOKEN." },
      { status: 500 }
    );
  }

  const month = new URL(req.url).searchParams.get("month") || "";
  const target = `${base.replace(/\/+$/, "")}/api/pips?token=${encodeURIComponent(token)}${
    month ? `&month=${encodeURIComponent(month)}` : ""
  }`;

  // Render in piano gratuito può metterci qualche secondo a rispondere se si è
  // appena risvegliato. Oltre i 12s si taglia: meglio un errore leggibile che
  // una funzione che resta appesa fino al timeout della piattaforma.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(target, { signal: controller.signal });
    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const timedOut = err.name === "AbortError";
    return Response.json(
      {
        error: timedOut
          ? "Il bot non ha risposto in tempo."
          : "Il bot non è raggiungibile.",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timer);
  }
};

export const config = {
  path: "/api/bot-pips",
};
