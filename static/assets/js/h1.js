// home.js
let inFrame;

try {
  inFrame = window !== top;
} catch (e) {
  inFrame = true;
}
if (!localStorage.getItem("ab")) localStorage.setItem("ab", true);
// Particles - Christmas Theme
document.addEventListener("DOMContentLoaded", event => {
  // Set Christmas theme background
  const style = document.createElement("style");
  style.textContent = `
    :root {
      --bg-c: linear-gradient(135deg, #0a1f3e 0%, #1a2a4e 50%, #0d2a47 100%);
    }
    #particles-js {
      background: linear-gradient(135deg, #0a1f3e 0%, #1a2a4e 50%, #0d2a47 100%) !important;
    }
  `;
  document.head.appendChild(style);
  const particlesConfig = {
    particles: {
      number: {
        value: 150,
        density: {
          enable: true,
          value_area: 800,
        },
      },
      color: {
        value: "#ffffff",
      },
      shape: {
        type: "circle",
        stroke: {
          width: 0,
          color: "#000000",
        },
        polygon: {
          nb_sides: 5,
        },
        image: {
          src: "img/github.svg",
          width: 100,
          height: 100,
        },
      },
      opacity: {
        value: 0.8,
        random: true,
        anim: {
          enable: true,
          speed: 0.5,
          opacity_min: 0.3,
          sync: false,
        },
      },
      size: {
        value: 5,
        random: true,
        anim: {
          enable: false,
          speed: 40,
          size_min: 2,
          sync: false,
        },
      },
      line_linked: {
        enable: false,
        distance: 150,
        color: "#ffffff",
        opacity: 0.4,
        width: 1,
      },
      move: {
        enable: true,
        speed: 1.5,
        direction: "bottom",
        random: true,
        straight: false,
        out_mode: "out",
        bounce: false,
        attract: {
          enable: false,
          rotateX: 600,
          rotateY: 1200,
        },
      },
    },
    interactivity: {
      detect_on: "canvas",
      events: {
        onhover: {
          enable: false,
          mode: "repulse",
        },
        onclick: {
          enable: false,
          mode: "push",
        },
        resize: true,
      },
      modes: {
        grab: {
          distance: 400,
          line_linked: {
            opacity: 1,
          },
        },
        bubble: {
          distance: 400,
          size: 40,
          duration: 2,
          opacity: 8,
          speed: 3,
        },
        repulse: {
          distance: 40,
          duration: 0.4,
        },
        push: {
          particles_nb: 4,
        },
        remove: {
          particles_nb: 2,
        },
      },
    },
    retina_detect: true,
  };
  particlesJS("particles-js", particlesConfig);

  // Christmas Lights
  createChristmasLights();

  // Santa Sleigh Animation
  setInterval(() => {
    createSantaSleigh();
  }, 300000); // 5 minutes

  // Create Santa on load after a delay
  setTimeout(() => {
    createSantaSleigh();
  }, 10000);
});

function createChristmasLights() {
  const container = document.createElement("div");
  container.className = "christmas-lights-container";

  const colors = ["light-red", "light-green", "light-gold", "light-white"];

  // Create lights scattered across the top and sides
  for (let i = 0; i < 40; i++) {
    const light = document.createElement("div");
    light.className = `christmas-light ${colors[Math.floor(Math.random() * colors.length)]}`;

    const randomTop = Math.random() * 30 + "%";
    const randomLeft = Math.random() * 100 + "%";
    const randomDelay = Math.random() * 1.5 + "s";

    light.style.top = randomTop;
    light.style.left = randomLeft;
    light.style.animationDelay = randomDelay;

    container.appendChild(light);
  }

  document.body.appendChild(container);
}

function createSantaSleigh() {
  // Remove existing sleigh if any
  const existingSleigh = document.querySelector(".santa-sleigh");
  if (existingSleigh) {
    existingSleigh.remove();
  }

  const sleigh = document.createElement("div");
  sleigh.className = "santa-sleigh";

  sleigh.innerHTML = `
    <div class="santa-container">
      <div class="santa-body">
        <div class="santa-head">
          <div class="santa-hat">
            <span style="display: none;"></span>
          </div>
        </div>
      </div>
      <div class="reindeer">
        <div class="reindeer-head">
          <div class="reindeer-antler reindeer-antler-left"></div>
          <div class="reindeer-antler reindeer-antler-right"></div>
        </div>
      </div>
      <div class="sleigh"></div>
    </div>
  `;

  document.body.appendChild(sleigh);

  // Remove sleigh after animation completes
  setTimeout(() => {
    sleigh.remove();
  }, 8000);
}
// Splash texts
const SplashT = [
  "Welcome to Novaworks",
  "Your ultimate proxy server",
  "Unblock websites seamlessly",
  "Check out our community",
  "Thanks for using Novaworks",
  "Fast and secure browsing",
  "Check out the settings page",
  "Stay anonymous online",
  "Browse freely with Novaworks",
  "Your privacy matters",
];

let SplashI = Math.floor(Math.random() * SplashT.length);
const SplashE = document.getElementById("splash");

function US() {
  SplashI = (SplashI + 1) % SplashT.length;
  SplashE.innerText = SplashT[SplashI];
}

SplashE.innerText = SplashT[SplashI];

SplashE.addEventListener("click", US);
// Random URL
function getRandomUrl() {
  const randomUrls = [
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
  return randomUrls[randRange(0, randomUrls.length)];
}

function randRange(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}
