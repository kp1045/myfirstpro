chrome.action.onClicked.addListener(async (tab) => {
  const url = tab.url || "";
  const title = tab.title || "";

  if (!url.includes("youtube.com/watch")) {
    chrome.action.setBadgeBackgroundColor({ color: "#888888" });
    chrome.action.setBadgeText({ text: "—" });
    setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2000);
    return;
  }

  let videoId;
  try {
    const urlObj = new URL(url);
    videoId = urlObj.searchParams.get("v");
  } catch (e) {
    videoId = null;
  }

  if (!videoId) {
    chrome.action.setBadgeBackgroundColor({ color: "#888888" });
    chrome.action.setBadgeText({ text: "!" });
    setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2000);
    return;
  }

  const thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  const cleanUrl = `https://www.youtube.com/watch?v=${videoId}`;

  try {
    // Check for duplicate
    const checkRes = await fetch(
      `${SUPABASE_URL}/rest/v1/videos?url=eq.${encodeURIComponent(cleanUrl)}&select=id`,
      {
        headers: {
          "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
          "apikey": SUPABASE_ANON_KEY
        }
      }
    );

    if (!checkRes.ok) {
      throw new Error(`Duplicate check failed: ${checkRes.status}`);
    }

    const existing = await checkRes.json();

    if (existing.length > 0) {
      chrome.action.setBadgeBackgroundColor({ color: "#888888" });
      chrome.action.setBadgeText({ text: "✓" });
      setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2500);
      return;
    }

    // Insert new video
    const insertRes = await fetch(`${SUPABASE_URL}/rest/v1/videos`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "apikey": SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        url: cleanUrl,
        title: title,
        thumbnail: thumbnail,
        saved_at: new Date().toISOString()
      })
    });

    if (!insertRes.ok) {
      throw new Error(`Insert failed: ${insertRes.status}`);
    }

    chrome.action.setBadgeBackgroundColor({ color: "#00aa00" });
    chrome.action.setBadgeText({ text: "✓" });
    setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2500);

  } catch (err) {
    console.error("TubeVault error:", err);
    chrome.action.setBadgeBackgroundColor({ color: "#cc0000" });
    chrome.action.setBadgeText({ text: "!" });
    setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2500);
  }
});
