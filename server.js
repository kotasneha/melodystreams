// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// serve static assets
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "src")));

// /playlist endpoint returns array of songs found in public/songs
app.get("/playlist", (req, res) => {
  const songsDir = path.join(__dirname, "public", "songs");
  const coversDir = path.join(__dirname, "public", "covers");

  if (!fs.existsSync(songsDir)) {
    return res.json([]);
  }

  const files = fs.readdirSync(songsDir).filter(f => f.toLowerCase().endsWith(".mp3"));

  const songs = files.map((file, idx) => {
    const name = path.parse(file).name;

    // prefer PNG (your requested format); otherwise check common extensions
    const exts = [".png", ".webp", ".jpg", ".jpeg"];
    let coverFound = null;
    for (const ext of exts) {
      const p = path.join(coversDir, name + ext);
      if (fs.existsSync(p)) { coverFound = `/covers/${name + ext}`; break; }
    }
    if (!coverFound) coverFound = "/covers/default.jpg"; // fallback

    // a simple background color (optional) - cycles among a few colors
    const colors = ["#1db954", "#4b7bec", "#ff6b6b", "#ffcc00"];
    const bg = colors[idx % colors.length];

    return {
      title: name,
      file: `/songs/${file}`,
      cover: coverFound,
      bg
    };
  });

  res.json(songs);
});

app.listen(PORT, () => {
  console.log(`🚀 MelodyStreams running at http://localhost:${PORT}`);
});
