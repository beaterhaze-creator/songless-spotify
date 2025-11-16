// api/playlist.js

async function getSpotifyAccessToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization:
        "Basic " + Buffer.from(clientId + ":" + clientSecret).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();
  return data.access_token;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const playlistId = req.query.playlistId;
  if (!playlistId) {
    return res.status(400).json({ error: "playlistId mancante" });
  }

  const token = await getSpotifyAccessToken();

  const apiUrl = `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=100`;
  const spotifyRes = await fetch(apiUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await spotifyRes.json();

  const songs = (data.items || [])
    .map((item) => {
      const track = item.track;
      if (!track || !track.preview_url) return null;

      return {
        title: track.name,
        artist: track.artists?.[0]?.name || "",
        audioUrl: track.preview_url,
      };
    })
    .filter(Boolean);

  return res.status(200).json({ songs });
}
