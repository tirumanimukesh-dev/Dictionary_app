const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const result = document.getElementById("result");
const voiceBtn = document.getElementById("voiceBtn");
const voiceOverlay = document.getElementById("voiceOverlay");
const voiceText = document.getElementById("voiceText");

async function getData(word) {
  result.innerHTML = "Loading…";
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
  const data = await res.json();

  if (data.title) {
    result.innerHTML = "❌ Word not found";
    return;
  }

  const d = data[0];
  const m = d.meanings[0];
  const audio = d.phonetics?.[0]?.audio;

  result.innerHTML = `
    <h2>${d.word} ${audio ? `<span onclick="new Audio('${audio}').play()"><i class="fa-solid fa-volume-high"></i></span>` : ""}</h2>
    <p><b>${m.partOfSpeech}</b></p>
    <p><b>Phonetic:</b> ${d.phonetic || "N/A"}</p>
    <p><b>Meaning:</b> ${m.definitions[0].definition}</p>
    <p><b>Example:</b> ${m.definitions[0].example || "N/A"}</p>

    <div class="synonyms-title">Synonyms</div>
    <div class="synonyms">
      ${m.synonyms.slice(0,6).map(s => `<span>${s}</span>`).join("")}
    </div>

    <div class="read-more-wrapper">
      <a class="read-more" href="${d.sourceUrls[0]}" target="_blank">Read More</a>
    </div>
  `;
}

searchBtn.onclick = () => searchInput.value && getData(searchInput.value);
searchInput.addEventListener("keydown", e => e.key === "Enter" && searchBtn.click());

if ("webkitSpeechRecognition" in window) {
  const rec = new webkitSpeechRecognition();
  rec.lang = "en-US";
  rec.interimResults = true;

  voiceBtn.onclick = () => {
    voiceOverlay.classList.add("active");
    rec.start();
  };

  rec.onresult = e => {
    const t = [...e.results].map(r => r[0].transcript).join("");
    voiceText.textContent = t;
    searchInput.value = t;
  };

  rec.onend = () => {
    voiceOverlay.classList.remove("active");
    searchBtn.click();
  };
}