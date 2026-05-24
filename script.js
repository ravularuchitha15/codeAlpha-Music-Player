/**
 * EchoStream Music Player Logic
 * Pure JavaScript with modern ES6+ features
 */

// --- Song Database ---
const songs = [
    {
        id: 1,
        title: "Neon Dreams",
        artist: "Digital Wanderer",
        cover: "images/album1.png",
        src: "https://www.learningcontainer.com/wp-content/uploads/2020/02/Kalimba.mp3"
    },
    {
        id: 2,
        title: "Sunset Vibes",
        artist: "Synth Explorer",
        cover: "images/album2.png",
        src: "https://samplelib.com/lib/preview/mp3/sample-9s.mp3"
    },
    {
        id: 3,
        title: "Minimalist Echoes",
        artist: "Geometric Beats",
        cover: "images/album3.png",
        src: "https://samplelib.com/lib/preview/mp3/sample-12s.mp3"
    }
];

// --- State Management ---
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let favorites = new Set();

// --- DOM Elements ---
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');
const favoriteBtn = document.getElementById('favorite-btn');
const themeToggle = document.getElementById('theme-toggle');

const songTitle = document.getElementById('song-title');
const artistName = document.getElementById('artist-name');
const albumArt = document.getElementById('album-art');
const artGlow = document.getElementById('art-glow');
const playlistContainer = document.getElementById('playlist');
const searchInput = document.getElementById('search-input');

const progressContainer = document.getElementById('progress-container');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('total-duration');

const volumeSlider = document.getElementById('volume-slider');
const volumeIcon = document.getElementById('volume-icon');

// --- Initialization ---
function init() {
    renderPlaylist(songs);
    loadSong(songs[currentSongIndex]);
    setupEventListeners();
    console.log("EchoStream Initialized");
}

// --- Player Logic ---

function loadSong(song) {
    if (!song) return;
    
    songTitle.innerText = song.title;
    artistName.innerText = song.artist;
    albumArt.src = song.cover;
    artGlow.style.backgroundImage = `url(${song.cover})`;
    audio.src = song.src;
    
    // Update active state in playlist
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item) => {
        const titleEl = item.querySelector('.song-name');
        if (titleEl && titleEl.innerText === song.title) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Check favorite status
    if (favorites.has(song.id)) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
    }
}

function playSong() {
    isPlaying = true;
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    document.querySelector('.album-art-container').classList.add('playing');
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.error("Playback failed:", error);
            isPlaying = false;
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
        });
    }
}

function pauseSong() {
    isPlaying = false;
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
    document.querySelector('.album-art-container').classList.remove('playing');
    audio.pause();
    // Explicit Stop for recalcitrant browsers
    audio.currentTime = audio.currentTime; 
}

function prevSong() {
    currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    loadSong(songs[currentSongIndex]);
    if (isPlaying) playSong();
}

function nextSong() {
    if (isShuffle) {
        currentSongIndex = Math.floor(Math.random() * songs.length);
    } else {
        currentSongIndex = (currentSongIndex + 1) % songs.length;
    }
    loadSong(songs[currentSongIndex]);
    if (isPlaying) playSong();
}

function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (isNaN(duration)) return;
    
    const progressPercent = (currentTime / duration) * 100;
    progressBar.style.width = `${progressPercent}%`;

    const currentMinutes = Math.floor(currentTime / 60);
    const currentSeconds = Math.floor(currentTime % 60);
    currentTimeEl.innerText = `${currentMinutes}:${currentSeconds.toString().padStart(2, '0')}`;

    const durationMinutes = Math.floor(duration / 60);
    const durationSeconds = Math.floor(duration % 60);
    durationEl.innerText = `${durationMinutes}:${durationSeconds.toString().padStart(2, '0')}`;
}

function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    if (duration) {
        audio.currentTime = (clickX / width) * duration;
    }
}

// --- Library / Playlist UI ---

function renderPlaylist(songsToRender) {
    playlistContainer.innerHTML = '';
    songsToRender.forEach((song) => {
        const item = document.createElement('div');
        item.className = `playlist-item`;
        item.innerHTML = `
            <img src="${song.cover}" alt="Cover">
            <div class="song-info">
                <span class="song-name">${song.title}</span>
                <span class="song-artist">${song.artist}</span>
            </div>
        `;
        item.onclick = () => {
            currentSongIndex = songs.findIndex(s => s.id === song.id);
            loadSong(songs[currentSongIndex]);
            playSong();
        };
        playlistContainer.appendChild(item);
    });
}

function filterSongs(query) {
    const filtered = songs.filter(song => 
        song.title.toLowerCase().includes(query.toLowerCase()) || 
        song.artist.toLowerCase().includes(query.toLowerCase())
    );
    renderPlaylist(filtered);
    loadSong(songs[currentSongIndex]); // Maintain active song highlight
}

// --- Event Listeners ---

function setupEventListeners() {
    playBtn.addEventListener('click', () => {
        isPlaying ? pauseSong() : playSong();
    });

    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);

    audio.addEventListener('timeupdate', updateProgress);
    progressContainer.addEventListener('click', setProgress);

    audio.addEventListener('ended', () => {
        if (isRepeat) {
            audio.currentTime = 0;
            playSong();
        } else {
            nextSong();
        }
    });

    volumeSlider.addEventListener('input', (e) => {
        const value = e.target.value;
        audio.volume = value / 100;
        if (value == 0) volumeIcon.className = 'fas fa-volume-mute';
        else if (value < 50) volumeIcon.className = 'fas fa-volume-low';
        else volumeIcon.className = 'fas fa-volume-high';
    });

    shuffleBtn.addEventListener('click', () => {
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active', isShuffle);
    });

    repeatBtn.addEventListener('click', () => {
        isRepeat = !isRepeat;
        repeatBtn.classList.toggle('active', isRepeat);
    });

    favoriteBtn.addEventListener('click', () => {
        const songId = songs[currentSongIndex].id;
        if (favorites.has(songId)) {
            favorites.delete(songId);
            favoriteBtn.classList.remove('active');
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
        } else {
            favorites.add(songId);
            favoriteBtn.classList.add('active');
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
        }
    });

    searchInput.addEventListener('input', (e) => filterSongs(e.target.value));

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        themeToggle.innerHTML = isLight ? 
            '<i class="fas fa-sun"></i><span>Light Mode</span>' : 
            '<i class="fas fa-moon"></i><span>Dark Mode</span>';
    });

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            isPlaying ? pauseSong() : playSong();
        } else if (e.code === 'ArrowRight') nextSong();
        else if (e.code === 'ArrowLeft') prevSong();
    });

    // Options Menu Toggle Logic
    const optionsBtn = document.getElementById('options-btn');
    const optionsMenu = document.getElementById('options-menu');
    
    if (optionsBtn && optionsMenu) {
        optionsBtn.addEventListener('click', (e) => {
            console.log("Options clicked");
            e.stopPropagation();
            optionsMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', () => optionsMenu.classList.add('hidden'));

        optionsMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            const li = e.target.closest('li');
            if (li) {
                const action = li.dataset.action;
                alert(`Action: ${action.toUpperCase()} activated!`);
                optionsMenu.classList.add('hidden');
            }
        });
    }
}

audio.volume = volumeSlider.value / 100;
init();
