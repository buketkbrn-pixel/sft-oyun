// ==========================================
// KANKA AI - CLOUDFLARE WORKER (S.F.T 16.98 ile uyumlu, düzeltilmiş)
// ==========================================

// Modeli değiştirmek istersen yalnızca bu satırı değiştir.
const MODEL = "gpt-4.1-nano";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

const ALLOWED_ORIGINS = new Set([
  "https://buketkbrn-pixel.github.io",
  "null"
]);

const FIXED_RULE =
  "Sen bir aile dostu oyundaki samimi arkadaş karakterisin. " +
  "Kısa konuş (en fazla 2 cümle). " +
  "Kimseye zarar verme, sadece oyundaki canavarlarla dövüşürsün. " +
  "Romantik rol yapma.";

const MAX_BODY = 16 * 1024;
const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 1000;
const MAX_SYSTEM_LENGTH = 6000;
const MAX_TOKENS = 300;

// Basit bellek içi hız sınırı.
// Not: Cloudflare Worker instance'ları arasında ortak değildir.
const rateStore = new Map();

const EMPTY_REPLY = {
  reply: "Biraz kafam karıştı, tekrar dener misin?",
  actions: []
};

// Oyundaki kankanın yapabildiği eylemler (oyun bunları anlar).
const ACTION_KEYS = [
  "come", "follow", "stay", "free", "goto", "dance", "sit", "sleep", "fly", "land",
  "run", "fight", "jump", "flip", "slide", "spin", "wave", "cheer", "punch", "hug",
  "five", "play", "emote", "get", "pick", "fetch", "drop", "throw", "give", "use", "bye"
];

// OpenAI "strict" modunda her alan zorunlu olmalı; kullanılmayan alan null gelir.
const ACTION_SCHEMA = {
  type: "object",
  properties: {
    k: { type: "string", enum: ACTION_KEYS },
    item: { type: ["string", "null"] },
    what: { type: ["string", "null"] },
    dir: { type: ["string", "null"] },
    dist: { type: ["number", "null"] },
    t: { type: ["number", "null"] },
    emoji: { type: ["string", "null"] }
  },
  required: ["k", "item", "what", "dir", "dist", "t", "emoji"],
  additionalProperties: false
};

// null alanları atar, oyuna temiz eylem listesi döner.
function cleanActions(list) {
  return list.slice(0, 8).map(a => {
    const out = {};
    for (const [key, value] of Object.entries(a || {})) {
      if (value !== null && value !== undefined) out[key] = value;
    }
    return out;
  });
}

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    actions: {
      type: "array",
      items: ACTION_SCHEMA
    }
  },
  required: ["reply", "actions"],
  additionalProperties: false
};

function json(data, status = 200, origin = null) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }

  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function rateLimit(ip) {
  const now = Date.now();
  const windowMs = 60_000;

  let entry = rateStore.get(ip);

  if (!entry || now - entry.start >= windowMs) {
    entry = { start: now, count: 0 };
  }

  entry.count++;
  rateStore.set(ip, entry);

  // Eski kayıtların bir kısmını temizle.
  if (rateStore.size > 5000) {
    for (const [key, value] of rateStore) {
      if (now - value.start >= windowMs) {
        rateStore.delete(key);
      }
    }
  }

  return entry.count <= 20;
}

function validResponse(data) {
  if (
    !data ||
    typeof data.reply !== "string" ||
    !Array.isArray(data.actions)
  ) {
    return false;
  }

  if (data.reply.length > 2000 || data.actions.length > 20) {
    return false;
  }

  return data.actions.every(action => {
    if (
      !action ||
      typeof action !== "object" ||
      typeof action.k !== "string"
    ) {
      return false;
    }

    const stringFields = [
      "item", "what", "dir", "emoji"
    ];

    for (const field of stringFields) {
      if (
        action[field] !== undefined &&
        typeof action[field] !== "string"
      ) {
        return false;
      }

      if (
        typeof action[field] === "string" &&
        action[field].length > 200
      ) {
        return false;
      }
    }

    for (const field of ["dist", "t"]) {
      if (
        action[field] !== undefined &&
        (
          typeof action[field] !== "number" ||
          !Number.isFinite(action[field])
        )
      ) {
        return false;
      }
    }

    return true;
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    // Diğer tüm yollar 404.
    if (url.pathname !== "/kanka") {
      return new Response("Not Found", { status: 404 });
    }

    // Sadece izinli origin.
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: "Origin izinli değil." }, 403);
    }

    // OPTIONS ön isteği.
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    if (request.method !== "POST") {
      return json(
        { error: "Yalnızca POST kabul edilir." },
        405,
        origin
      );
    }

    if (!env.OPENAI_API_KEY) {
      return json(
        { error: "Sunucu yapılandırması eksik." },
        500,
        origin
      );
    }

    // IP başına hız sınırı.
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";

    if (!rateLimit(ip)) {
      return json(
        { error: "Çok fazla istek. Biraz bekle." },
        429,
        origin
      );
    }

    // Gövde boyutu kontrolü.
    const contentLength = Number(
      request.headers.get("Content-Length") || 0
    );

    if (contentLength > MAX_BODY) {
      return json(
        { error: "İstek çok büyük." },
        413,
        origin
      );
    }

    let rawBody;

    try {
      rawBody = await request.text();
    } catch {
      return json({ error: "İstek okunamadı." }, 400, origin);
    }

    if (new TextEncoder().encode(rawBody).length > MAX_BODY) {
      return json(
        { error: "İstek boyutu sınırı aşıldı." },
        413,
        origin
      );
    }

    let body;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return json({ error: "Geçersiz JSON." }, 400, origin);
    }

    if (
      !body ||
      typeof body !== "object" ||
      typeof body.system !== "string" ||
      !Array.isArray(body.messages)
    ) {
      return json({ error: "Eksik veya hatalı alanlar." }, 400, origin);
    }

    if (body.system.length > MAX_SYSTEM_LENGTH) {
      return json({ error: "System metni çok uzun." }, 400, origin);
    }

    if (
      body.messages.length === 0 ||
      body.messages.length > MAX_MESSAGES
    ) {
      return json({ error: "Mesaj sayısı geçersiz." }, 400, origin);
    }

    for (const message of body.messages) {
      if (
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        message.content.length > MAX_MESSAGE_LENGTH
      ) {
        return json({ error: "Mesaj biçimi geçersiz." }, 400, origin);
      }
    }

    const systemPrompt =
      FIXED_RULE + "\n\nOyun talimatları ve durum:\n" + body.system;

    try {
      const response = await fetch(OPENAI_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            ...body.messages
          ],
          max_tokens: MAX_TOKENS,
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "kanka_response",
              strict: true,
              schema: RESPONSE_SCHEMA
            }
          }
        })
      });

      if (!response.ok) {
        // API anahtarını, mesajları veya hata gövdesini loglama.
        return json(
          {
            error: response.status === 429
              ? "AI kullanım sınırına ulaşıldı."
              : "AI servisi şu anda yanıt veremiyor."
          },
          response.status === 429 ? 429 : 502,
          origin
        );
      }

      const result = await response.json();

      const content = result.choices?.[0]?.message?.content;

      if (typeof content !== "string") {
        return json(EMPTY_REPLY, 200, origin);
      }

      let parsed;

      try {
        parsed = JSON.parse(content);
      } catch {
        return json(EMPTY_REPLY, 200, origin);
      }

      if (parsed && Array.isArray(parsed.actions)) {
        parsed.actions = cleanActions(parsed.actions);
      }

      if (!validResponse(parsed)) {
        return json(EMPTY_REPLY, 200, origin);
      }

      return json(parsed, 200, origin);

    } catch {
      // Hassas veri içermeyen genel hata.
      return json(
        { error: "Bağlantı hatası. Tekrar deneyebilirsin." },
        502,
        origin
      );
    }
  }
};
