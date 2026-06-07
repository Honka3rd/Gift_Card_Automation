const SAMPLE_DATA_URL = "./sample-data.json";

const emptyCardData = {
  recipientName: "Friend",
  senderName: "Someone",
  blessingText: "",
  photos: [],
  templateType: "letter-envelope",
  style: "ins-minimal",
};

function readJsonDataScript() {
  const dataScript = document.getElementById("gift-card-data");

  if (!dataScript?.textContent.trim()) {
    return null;
  }

  try {
    return JSON.parse(dataScript.textContent);
  } catch (error) {
    console.warn("Invalid #gift-card-data JSON. Falling back to demo data.", error);
    return null;
  }
}

function getInjectedCardData() {
  return window.ENVELOPE_CARD_DATA || window.GIFT_CARD_DATA || readJsonDataScript();
}

async function loadSampleCardData() {
  try {
    const response = await fetch(SAMPLE_DATA_URL);

    if (!response.ok) {
      throw new Error(`Sample data request failed: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.warn("Unable to load sample-data.json. Rendering empty fallback data.", error);
    return emptyCardData;
  }
}

function normalizePhoto(photo) {
  if (typeof photo === "string") {
    return {
      src: photo,
      alt: "Memory photo",
    };
  }

  if (!photo || typeof photo !== "object") {
    return null;
  }

  return {
    src: photo.src || photo.url || photo.imageUrl || "",
    alt: photo.alt || photo.caption || "Memory photo",
    colors: Array.isArray(photo.colors) ? photo.colors : undefined,
  };
}

function normalizeCardData(cardData) {
  const hasSourceData = Boolean(cardData && typeof cardData === "object");
  const source = hasSourceData ? cardData : {};
  const recipientName = String(source.recipientName || source.recipient || emptyCardData.recipientName);
  const senderName = String(source.senderName || source.sender || emptyCardData.senderName);
  const photos = Array.isArray(source.photos)
    ? source.photos.map(normalizePhoto).filter(Boolean).slice(0, 3)
    : hasSourceData
      ? []
      : emptyCardData.photos;

  return {
    recipientName,
    senderName,
    blessingText: String(source.blessingText || source.message || emptyCardData.blessingText),
    photos,
    openingPrimary: source.openingPrimary ? String(source.openingPrimary) : `For ${recipientName}`,
    letterTo: source.letterTo ? String(source.letterTo) : `To ${recipientName}`,
    letterFrom: source.letterFrom ? String(source.letterFrom) : `— ${senderName}`,
    sealMonogram: source.sealMonogram ? String(source.sealMonogram) : `${senderName[0]} ♥ ${recipientName[0]}`,
    finalTitle: source.finalTitle ? String(source.finalTitle) : `Happy Birthday ${recipientName}`,
    madeWith: source.madeWith ? String(source.madeWith) : `Made with love by ${senderName}`,
    templateType: source.templateType || emptyCardData.templateType,
    style: source.style || emptyCardData.style,
  };
}

const stage = document.querySelector(".card-stage");
const sealButton = document.querySelector(".wax-seal");
const replayButton = document.querySelector(".replay-button");
const letterPhotos = document.querySelector('[data-field="letterPhotos"]');
const finalPhotos = document.querySelector('[data-field="finalPhotos"]');

let finalTimer;
let currentCardData = normalizeCardData(emptyCardData);

function createPhotoSvg(colors = ["#e8b7b7", "#f8f5f0", "#d4b483"], index) {
  const [first, second, third] = colors;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 204">
      <defs>
        <linearGradient id="g${index}" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="${first}"/>
          <stop offset="0.58" stop-color="${second}"/>
          <stop offset="1" stop-color="${third}"/>
        </linearGradient>
      </defs>
      <rect width="160" height="204" fill="url(#g${index})"/>
      <circle cx="${index === 1 ? 52 : 108}" cy="58" r="22" fill="#fffaf2" opacity=".36"/>
      <path d="M0 150 C40 124 70 132 104 104 C128 84 144 82 160 92 L160 204 L0 204 Z" fill="#0f1222" opacity=".16"/>
      <path d="M20 156 C52 130 84 138 122 112" fill="none" stroke="#d4b483" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createPolaroid(photo, index) {
  const frame = document.createElement("figure");
  frame.className = "polaroid";
  frame.style.setProperty("--tilt", `${[-5, 3, -2][index] ?? 2}deg`);

  const image = document.createElement("img");
  image.className = "photo";
  image.src = photo.src || createPhotoSvg(photo.colors, index);
  image.alt = photo.alt || "Memory photo";

  frame.append(image);
  return frame;
}

function createFinalCelebration() {
  const celebration = document.createElement("div");
  celebration.className = "celebration-firework";
  celebration.setAttribute("aria-hidden", "true");

  const particleAngles = [
    -92, -82, -72, -61, -51, -41, -31, -21, -11, -1, 9, 20,
    31, 42, 53, 64, 75, 87, 99, 112, 125, 138, 151, 164,
    178, 193, 208, 224, 240, 256, 272, 288, 304, 320, 336, 352,
  ];

  for (let index = 0; index < 18; index += 1) {
    const ray = document.createElement("span");
    ray.className = "firework-ray";
    ray.style.setProperty("--angle", `${index * 20 - 90}deg`);
    ray.style.setProperty("--distance", `${44 + (index % 3) * 10}px`);
    ray.style.setProperty("--delay", `${(index % 5) * 0.035}s`);
    celebration.append(ray);
  }

  particleAngles.forEach((angle, index) => {
    const particle = document.createElement("span");
    const distance = 70 + ((index * 13) % 50);
    const delay = (index % 7) * 0.045;
    const size = 2.7 + (index % 4) * 0.85;

    particle.className = "firework-particle";
    particle.style.setProperty("--angle", `${angle}deg`);
    particle.style.setProperty("--distance", `${distance}px`);
    particle.style.setProperty("--delay", `${delay}s`);
    particle.style.setProperty("--size", `${size}px`);
    celebration.append(particle);
  });

  for (let index = 0; index < 9; index += 1) {
    const dust = document.createElement("span");
    dust.className = "firework-dust";
    dust.style.setProperty("--x", `${[-48, -31, -18, 7, 24, 39, 54, -56, 45][index]}px`);
    dust.style.setProperty("--y", `${[-18, 24, -44, 38, -28, 8, 31, 4, -49][index]}px`);
    dust.style.setProperty("--delay", `${0.95 + index * 0.08}s`);
    celebration.append(dust);
  }

  return celebration;
}

function renderFinalPhotos(photos) {
  const photoCount = Math.min(photos.length, 3);
  finalPhotos.className = `final-photos final-photos-${photoCount}`;

  if (photoCount === 0) {
    finalPhotos.replaceChildren(createFinalCelebration());
    return;
  }

  finalPhotos.replaceChildren(...photos.slice(0, 3).map(createPolaroid));
}

function renderLetterPhotos(photos) {
  const photoCount = Math.min(photos.length, 3);
  letterPhotos.className = `memory-strip memory-strip-${photoCount}`;

  if (photoCount === 0) {
    letterPhotos.replaceChildren(createFinalCelebration());
    return;
  }

  letterPhotos.replaceChildren(...photos.slice(0, 3).map(createPolaroid));
}

function renderCard(cardData) {
  const data = normalizeCardData(cardData);
  currentCardData = data;

  document.querySelector('[data-field="letterTo"]').textContent = data.letterTo;
  document.querySelector('[data-field="blessingText"]').textContent = data.blessingText;
  document.querySelector('[data-field="senderName"]').textContent = data.letterFrom;
  document.querySelector('[data-field="openingPrimary"]').textContent = data.openingPrimary;
  document.querySelector('[data-field="sealMonogram"]').textContent = data.sealMonogram;
  document.querySelector('[data-field="finalTitle"]').textContent = data.finalTitle;
  document.querySelector('[data-field="madeWith"]').textContent = data.madeWith;

  renderLetterPhotos(data.photos);
  renderFinalPhotos(data.photos);

  return data;
}

function openLetter() {
  if (stage.classList.contains("is-opening")) {
    return;
  }

  clearTimeout(finalTimer);
  stage.classList.add("is-opening");

  window.setTimeout(() => {
    stage.classList.add("is-letter");
  }, 420);

  finalTimer = window.setTimeout(() => {
    stage.classList.add("is-final");
  }, 8200);
}

function replay() {
  clearTimeout(finalTimer);
  stage.className = "card-stage";

  for (const photo of letterPhotos.children) {
    photo.style.animation = "none";
    window.requestAnimationFrame(() => {
      photo.style.animation = "";
    });
  }
}

const envelopeTemplateApi = {
  render: renderCard,
  getData: () => currentCardData,
};

window.EnvelopeTemplate = envelopeTemplateApi;
globalThis.EnvelopeTemplate = envelopeTemplateApi;
window.addEventListener("envelope-template:render", (event) => {
  renderCard(event.detail);
});

async function initializeCard() {
  renderCard(getInjectedCardData() || (await loadSampleCardData()));
}

initializeCard();
sealButton.addEventListener("click", openLetter);
replayButton.addEventListener("click", replay);
