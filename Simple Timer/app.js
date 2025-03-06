const display = document.querySelector('.display');
let isRunning = true;
let isStopwatch = false;
let startTime = null;
let elapsedTime = 0;
let laps = [];

function updateClock() {
  if (!isRunning && !isStopwatch) return;
  
  if (isStopwatch) {
    if (isRunning) {
      if (!startTime) startTime = Date.now() - elapsedTime;
      const elapsed = Date.now() - startTime;
      const hours = Math.floor(elapsed / 3600000).toString().padStart(2, '0');
      const minutes = Math.floor((elapsed % 3600000) / 60000).toString().padStart(2, '0');
      const seconds = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
      const milliseconds = Math.floor((elapsed % 1000) / 10).toString().padStart(2, '0');
      display.textContent = `${hours}:${minutes}:${seconds}.${milliseconds}`;
    }
  } else {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    display.textContent = `${hours}:${minutes}:${seconds}`;
  }
}

function toggleRunning() {
  isRunning = !isRunning;
  const playPauseButton = document.querySelector('.play-pause-btn');
  playPauseButton.textContent = isRunning ? 'Pause' : 'Play';
  
  if (isStopwatch) {
    if (isRunning) {
      startTime = Date.now() - elapsedTime;
    } else {
      elapsedTime = Date.now() - startTime;
      startTime = null;
    }
  }
}

function recordLap() {
  if (!isStopwatch) return;
  
  if (laps.length >= 3) {
    laps.shift(); // Remove the oldest lap
  }
  laps.push(display.textContent);
  updateLapDisplay();
}

function updateLapDisplay() {
  const lapsDisplay = document.querySelector('.laps');
  if (lapsDisplay) {
    lapsDisplay.innerHTML = laps.map((lap, i) => {
      const lapNumber = laps.length - i;
      return `<div>Lap ${lapNumber}: ${lap}</div>`;
    }).reverse().join('');
  }
}

function toggleMode() {
  isStopwatch = !isStopwatch;
  isRunning = true;
  startTime = null;
  elapsedTime = 0;
  laps = [];
  
  // Update title and button text
  document.querySelector('h1').textContent = isStopwatch ? 'Stopwatch' : 'Timer';
  document.querySelector('.mode-btn').textContent = isStopwatch ? 'Timer' : 'Stopwatch';
  document.querySelector('.play-pause-btn').textContent = 'Pause';
  
  updateLapDisplay();
}

function resetStopwatch() {
  if (!isStopwatch) return;
  isRunning = false;
  startTime = null;
  elapsedTime = 0;
  laps = [];
  display.textContent = '00:00:00.00';
  document.querySelector('.play-pause-btn').textContent = 'Play';
  updateLapDisplay();
}

// Add this line before creating the controls
const title = document.createElement('h1');
title.textContent = isStopwatch ? 'Stopwatch' : 'Timer';
display.parentNode.insertBefore(title, display);

// Add HTML elements
const controls = document.createElement('div');
controls.innerHTML = `
  <button class="play-pause-btn" onclick="toggleRunning()">Pause</button>
  <button class="lap-btn" onclick="recordLap()">Lap</button>
  <button class="reset-btn" onclick="resetStopwatch()">Reset</button>
  <button class="mode-btn" onclick="toggleMode()">Stopwatch</button>
  <div class="laps"></div>
`;
display.parentNode.insertBefore(controls, display.nextSibling);

updateClock();
setInterval(updateClock, 10);