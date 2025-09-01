// script.js
const playlistDiv = document.getElementById("playlist");
const player = document.getElementById("player");
const bg = document.getElementById("background");
const search = document.getElementById("search");
const nowPlaying = document.getElementById("nowPlaying");

let allSongs = [];

// load playlist from backend
async function loadPlaylist(){
  try {
    const res = await fetch("/playlist");
    allSongs = await res.json();
    renderSongs(allSongs);
  } catch(err) {
    playlistDiv.innerHTML = "<p style='color:lightgray'>Failed to load playlist.</p>";
    console.error(err);
  }
}

function renderSongs(songs){
  playlistDiv.innerHTML = "";
  if (!songs.length) {
    playlistDiv.innerHTML = "<p style='color:lightgray'>No songs found. Put MP3s into public/songs/</p>";
    return;
  }

  songs.forEach((song, idx) => {
    const card = document.createElement("div");
    card.className = "song-card";

    card.innerHTML = `
      <div class="img-wrap">
        <img src="${song.cover}" alt="${song.title}" onerror="this.src='/covers/default.jpg'">
      </div>
      <h3>${song.title}</h3>
    `;

    card.addEventListener("click", () => playSong(idx));
    playlistDiv.appendChild(card);
  });
}

function setBackground(url){
  // fade out -> change -> fade in for nicer transition
  bg.style.opacity = 0;
  setTimeout(()=> {
    bg.style.backgroundImage = `url('${url}')`;
    bg.style.opacity = 1;
  }, 180);
}

function playSong(idx){
  const song = allSongs[idx];
  if (!song) return;
  player.src = song.file;
  player.play().catch(()=>{}); // browsers may block autoplay; click is user interaction so should play
  nowPlaying.textContent = "Now playing: " + song.title;
  setBackground(song.cover || "/covers/default.jpg");
}

// search
search.addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  const filtered = allSongs.filter(s => s.title.toLowerCase().includes(q));
  renderSongs(filtered);
});

// initial load
loadPlaylist();
