document.addEventListener("DOMContentLoaded", async () => {
  const list = document.getElementById("video-list");

  function setStatus(message, type) {
    list.innerHTML = `<div class="status ${type}">${message}</div>`;
  }

  function truncate(text, maxLen) {
    if (!text) return "Untitled";
    return text.length > maxLen ? text.slice(0, maxLen) + "…" : text;
  }

  function buildCard(video) {
    const card = document.createElement("a");
    card.className = "card";
    card.href = video.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const thumb = document.createElement("img");
    thumb.className = "thumb";
    thumb.src = video.thumbnail || `https://img.youtube.com/vi//hqdefault.jpg`;
    thumb.alt = "thumbnail";
    thumb.loading = "lazy";

    const info = document.createElement("div");
    info.className = "info";

    const titleEl = document.createElement("p");
    titleEl.className = "title";
    titleEl.textContent = truncate(video.title, 60);

    const linkEl = document.createElement("span");
    linkEl.className = "link-label";
    linkEl.textContent = "Watch on YouTube →";

    info.appendChild(titleEl);
    info.appendChild(linkEl);
    card.appendChild(thumb);
    card.appendChild(info);
    return card;
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/videos?select=url,title,thumbnail,saved_at&order=saved_at.desc&limit=5`,
      {
        headers: {
          "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
          "apikey": SUPABASE_ANON_KEY
        }
      }
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const videos = await res.json();

    if (!videos.length) {
      setStatus("No videos saved yet.", "empty");
      return;
    }

    list.innerHTML = "";
    videos.forEach((v) => list.appendChild(buildCard(v)));

  } catch (err) {
    console.error("TubeVault popup error:", err);
    setStatus("Failed to load videos.", "error");
  }
});
