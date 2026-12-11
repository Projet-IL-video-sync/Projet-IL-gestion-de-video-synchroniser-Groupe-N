export function getYouTubeId(url) {
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

  let id = null;
  if (parsedUrl.hostname === "youtu.be") {
    id = parsedUrl.pathname.slice(1);
  } else if (parsedUrl.hostname.endsWith("youtube.com")) {
    const parts = parsedUrl.pathname.split("/");
    if (["embed", "shorts", "live"].includes(parts[1])) {
      id = parts[2];
    } else {
      id = parsedUrl.searchParams.get("v");
    }
  }

  return /^[\w-]{11}$/.test(id || "") ? id : null;
}