const DEFAULT_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyMBMx58HW_6LfHjlSBohYZ8NeDSfQ3eG769WHdZs1iko7NWkTt7fWzgJJjx4bhcH37aQ/exec";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  const targetUrl = process.env.APPS_SCRIPT_URL || DEFAULT_APPS_SCRIPT_URL;

  try {
    const payload =
      typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    const text = await upstream.text();

    try {
      const data = JSON.parse(text);
      return res.status(200).json(data);
    } catch {
      return res.status(200).json({
        ok: false,
        needsBackendHook: true,
        message:
          "Google Apps Script backend-এ doPost(e) API এখনও যুক্ত করা হয়নি। অ্যাডমিনকে Code.gs আপডেট করতে বলুন।",
      });
    }
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: "সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।",
    });
  }
}
