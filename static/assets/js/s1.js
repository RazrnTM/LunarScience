// settings.js
document.addEventListener("DOMContentLoaded", () => {
  // Makes the custom icon and name persistent
  const iconElement = document.getElementById("icon");
  const nameElement = document.getElementById("name");
  const customIcon = localStorage.getItem("CustomIcon");
  const customName = localStorage.getItem("CustomName");
  if (iconElement) iconElement.value = customIcon;
  if (nameElement) nameElement.value = customName;

  const abSwitch = document.getElementById("ab-settings-switch");
  if (abSwitch && localStorage.getItem("ab") === "true") {
    abSwitch.checked = true;
  }
});

// Dyn
document.addEventListener("DOMContentLoaded", () => {
  function pChange(selectedValue) {
    if (selectedValue === "uv") {
      localStorage.setItem("uv", "true");
      localStorage.setItem("dy", "false");
      localStorage.setItem("scramjet", "false");
    } else if (selectedValue === "dy") {
      localStorage.setItem("uv", "false");
      localStorage.setItem("dy", "true");
      localStorage.setItem("scramjet", "false");
    } else if (selectedValue === "scramjet") {
      localStorage.setItem("uv", "false");
      localStorage.setItem("dy", "false");
      localStorage.setItem("scramjet", "true");
    }
  }

  const pChangeElement = document.getElementById("pChange");

  if (pChangeElement) {
    pChangeElement.addEventListener("change", function () {
      const selectedOption = this.value;
      pChange(selectedOption);
    });

    const storedP = localStorage.getItem("uv");
    const storedDy = localStorage.getItem("dy");
    const storedScramjet = localStorage.getItem("scramjet");

    if (storedScramjet === "true") {
      pChangeElement.value = "scramjet";
    } else if (storedDy === "true" || storedDy === "auto") {
      pChangeElement.value = "dy";
    } else if (storedP === "true") {
      pChangeElement.value = "uv";
    } else {
      pChangeElement.value = "uv";
    }
  }
});

// Key
let eventKey = localStorage.getItem("eventKey") || "`";
let eventKeyRaw = localStorage.getItem("eventKeyRaw") || "`";
let pLink = localStorage.getItem("pLink") || "https://classroom.google.com/";

document.addEventListener("DOMContentLoaded", () => {
  const eventKeyInputElement = document.getElementById("eventKeyInput");
  const linkInputElement = document.getElementById("linkInput");
  if (eventKeyInputElement) eventKeyInputElement.value = eventKeyRaw;
  if (linkInputElement) linkInputElement.value = pLink;

  const selectedOption = localStorage.getItem("selectedOption");
  if (selectedOption) {
    updateHeadSection(selectedOption);
  }
});

const eventKeyInput = document.getElementById("eventKeyInput");
if (eventKeyInput) {
  eventKeyInput.addEventListener("input", () => {
    eventKey = eventKeyInput.value.split(",");
  });
}

const linkInput = document.getElementById("linkInput");
if (linkInput) {
  linkInput.addEventListener("input", () => {
    pLink = linkInput.value;
  });
}

function saveEventKey() {
  if (eventKeyInput) {
    eventKey = eventKeyInput.value.split(",");
    eventKeyRaw = eventKeyInput.value;
    localStorage.setItem("eventKey", JSON.stringify(eventKey));
    localStorage.setItem("pLink", pLink);
    localStorage.setItem("eventKeyRaw", eventKeyRaw);
    // biome-ignore lint: idk
    window.location = window.location;
  }
}
const dropdown = document.getElementById("dropdown");
if (dropdown) {
  const options = dropdown.getElementsByTagName("option");
  const sortedOptions = Array.from(options).sort((a, b) => a.textContent.localeCompare(b.textContent));

  while (dropdown.firstChild) {
    dropdown.removeChild(dropdown.firstChild);
  }

  for (const option of sortedOptions) {
    dropdown.appendChild(option);
  }
}

function saveIcon() {
  const iconElement = document.getElementById("icon");
  if (iconElement) {
    const iconValue = iconElement.value;
    console.log("saveIcon function called with icon value:", iconValue);
    localStorage.setItem("icon", iconValue);
  }
}

function saveName() {
  const nameElement = document.getElementById("name");
  if (nameElement) {
    const nameValue = nameElement.value;
    console.log("saveName function called with name value:", nameValue);
    localStorage.setItem("name", nameValue);
  }
}

function CustomIcon() {
  const iconElement = document.getElementById("icon");
  if (iconElement) {
    const iconValue = iconElement.value;
    console.log("saveIcon function called with icon value:", iconValue);
    localStorage.setItem("CustomIcon", iconValue);
  }
}

function CustomName() {
  const nameElement = document.getElementById("name");
  if (nameElement) {
    const nameValue = nameElement.value;
    console.log("saveName function called with name value:", nameValue);
    localStorage.setItem("CustomName", nameValue);
  }
}
function ResetCustomCloak() {
  localStorage.removeItem("CustomName");
  localStorage.removeItem("CustomIcon");
  const iconElem = document.getElementById("icon");
  const nameElem = document.getElementById("name");
  if (iconElem) iconElem.value = "";
  if (nameElem) nameElem.value = "";
}

function redirectToMainDomain() {
  const currentUrl = window.location.href;
  const mainDomainUrl = currentUrl.replace(/\/[^/]*$/, "");
  const target = mainDomainUrl + window.location.pathname;
  if (window !== top) {
    try {
      top.location.href = target;
    } catch {
      try {
        parent.location.href = target;
      } catch {
        window.location.href = target;
      }
    }
  } else window.location.href = mainDomainUrl + window.location.pathname;
}

document.addEventListener("DOMContentLoaded", event => {
  const icon = document.getElementById("tab-favicon");
  const name = document.getElementById("t");
  const selectedValue = localStorage.getItem("selectedOption") || "Default";
  const dropdownElement = document.getElementById("dropdown");
  if (dropdownElement) {
    dropdownElement.value = selectedValue;
  }
  updateHeadSection(selectedValue);
});

function handleDropdownChange(selectElement) {
  if (!selectElement) return;

  const selectedValue = selectElement.value;
  localStorage.removeItem("CustomName");
  localStorage.removeItem("CustomIcon");
  localStorage.setItem("selectedOption", selectedValue);
  updateHeadSection(selectedValue);
  redirectToMainDomain(selectedValue);
}

function updateHeadSection(selectedValue) {
  const icon = document.getElementById("tab-favicon");
  const name = document.getElementById("t");
  const customName = localStorage.getItem("CustomName");
  const customIcon = localStorage.getItem("CustomIcon");

  if (customName && customIcon && name && icon) {
    name.textContent = customName;
    icon.setAttribute("href", customIcon);
    localStorage.setItem("name", customName);
    localStorage.setItem("icon", customIcon);
  }
}
// Custom Background
document.addEventListener("DOMContentLoaded", () => {
  const saveButton = document.getElementById("save-button");
  const backgroundInput = document.getElementById("background-input");
  const resetButton = document.getElementById("reset-button");

  if (saveButton) {
    saveButton.addEventListener("click", () => {
      const imageURL = backgroundInput.value;
      if (imageURL.trim() !== "") {
        localStorage.setItem("backgroundImage", imageURL);
        document.body.style.backgroundImage = `url('${imageURL}')`;
        backgroundInput.value = "";
      } else {
        console.log("No image URL entered.");
      }
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      localStorage.removeItem("backgroundImage");
      document.body.style.backgroundImage = "url('default-background.jpg')";
      window.location.reload();
    });
  }
});

// Particles
const switches = document.getElementById("2");

if (switches) {
  if (window.localStorage.getItem("particles") !== "") {
    if (window.localStorage.getItem("particles") === "true") {
      switches.checked = true;
    } else {
      switches.checked = false;
    }
  }

  switches.addEventListener("change", event => {
    if (event.currentTarget.checked) {
      window.localStorage.setItem("particles", "true");
    } else {
      window.localStorage.setItem("particles", "false");
    }
  });
}
function toggleAB() {
  ab = localStorage.getItem("ab");
  if (!ab) {
    localStorage.setItem("ab", "true");
  } else if (ab === "true") {
    localStorage.setItem("ab", "false");
  } else {
    localStorage.setItem("ab", "true");
  }
}
// Search Engine
function EngineChange(dropdown) {
  if (!dropdown) return;

  const selectedEngine = dropdown.value;

  const engineUrls = {
    Brave: "https://search.brave.com/search?q=",
    Google: "https://www.google.com/search?q=",
    Bing: "https://www.bing.com/search?q=",
    Qwant: "https://www.qwant.com/?q=",
    Startpage: "https://www.startpage.com/search?q=",
    SearchEncrypt: "https://www.searchencrypt.com/search/?q=",
    Ecosia: "https://www.ecosia.org/search?q=",
  };

  localStorage.setItem("engine", engineUrls[selectedEngine]);
  localStorage.setItem("enginename", selectedEngine);

  dropdown.value = selectedEngine;
}

function SaveEngine() {
  const engineForm = document.getElementById("engine-form");
  if (engineForm) {
    const customEngine = engineForm.value;
    if (customEngine.trim() !== "") {
      localStorage.setItem("engine", customEngine);
      localStorage.setItem("enginename", "Custom");
    } else {
      alert("Please enter a custom search engine value.");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const selectedEngineName = localStorage.getItem("enginename");
  const dropdown = document.getElementById("engine");
  if (selectedEngineName && dropdown) {
    dropdown.value = selectedEngineName;
  }
});

function getRandomURL() {
  const randomURLS = [
    "https://kahoot.it",
    "https://classroom.google.com",
    "https://drive.google.com",
    "https://google.com",
    "https://docs.google.com",
    "https://slides.google.com",
    "https://www.nasa.gov",
    "https://blooket.com",
    "https://clever.com",
    "https://edpuzzle.com",
    "https://khanacademy.org",
    "https://wikipedia.org",
    "https://dictionary.com",
  ];
  return randomURLS[randRange(0, randomURLS.length)];
}

function randRange(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

function exportSaveData() {
  function getCookies() {
    const cookies = document.cookie.split("; ");
    const cookieObj = {};
    cookies.forEach(cookie => {
      const [name, value] = cookie.split("=");
      cookieObj[name] = value;
    });
    return cookieObj;
  }
  function getLocalStorage() {
    const localStorageObj = {};
    for (const key in localStorage) {
      if (Object.hasOwn(localStorage, key)) {
        localStorageObj[key] = localStorage.getItem(key);
      }
    }
    return localStorageObj;
  }
  const data = {
    cookies: getCookies(),
    localStorage: getLocalStorage(),
  };
  const dataStr = JSON.stringify(data, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "save_data.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importSaveData() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/json";
  input.onchange = event => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.cookies) {
          Object.entries(data.cookies).forEach(([key, value]) => {
            document.cookie = `${key}=${value}; path=/`;
          });
        }
        if (data.localStorage) {
          Object.entries(data.localStorage).forEach(([key, value]) => {
            localStorage.setItem(key, value);
          });
        }
        alert("Your save data has been imported. Please test it out.");
        alert("If you find any issues then report it in GitHub or the Interstellar Discord.");
      } catch (error) {
        console.error("Error parsing JSON file:", error);
      }
    };
    reader.readAsText(file);
  };
  input.click();
}
