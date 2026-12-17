const soundToggle = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");
const soundIcon = document.getElementById("soundIcon");
const toast = document.getElementById("toast");
let toastTimer;

const savedMute = localStorage.getItem("stillroom-muted") === "true";
setSoundState(!savedMute);

function setSoundState(isOn) {
  soundToggle.setAttribute("aria-pressed", String(!isOn));
  soundLabel.textContent = isOn ? "Sound on" : "Muted";
  soundIcon.textContent = isOn ? "♫" : "♪";
  localStorage.setItem("stillroom-muted", String(!isOn));
}

soundToggle.addEventListener("click", () => {
  const isCurrentlyMuted = soundToggle.getAttribute("aria-pressed") === "true";
  setSoundState(isCurrentlyMuted);
});

document.querySelectorAll("[data-game]").forEach((card) => {
  card.addEventListener("click", () => {
    const labels = {
      jigsaw: "Image Jigsaw",
      hidden: "Hidden Objects",
      arrows: "Arrow Escape"
    };
    showToast(`${labels[card.dataset.game]} is coming in the next build step.`);
  });
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}
