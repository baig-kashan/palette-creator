let currentColor = "#ff0000";
let currentOption = 0;
let currentPalette = [];

const colorInput = document.getElementById("colorInput");
const paletteSelect = document.getElementById("paletteSelect");
const createButton = document.getElementById("createButton");
const copyButton = document.getElementById("copyButton");

colorInput.addEventListener("input", (event) => {
  currentColor = event.target.value;
});

paletteSelect.addEventListener("input", (event) => {
  currentOption = event.target.value;
});

copyButton.addEventListener("click", (event) => {
  copyCSS(currentPalette);
});

createButton.addEventListener("click", () => {
  currentPalette = palettes[currentOption](currentColor);
});

// Conversion functions

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  let max = Math.max(r, g, b);
  let min = Math.min(r, g, b);
  let d = max - min;
  let h;
  if (d === 0) h = 0;
  else if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else if (max === b) h = (r - g) / d + 4;
  let l = (min + max) / 2;
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return [h * 60, s, l];
}

function hslToRgb(h, s, l) {
  let c = (1 - Math.abs(2 * l - 1)) * s;
  let hp = h / 60.0;
  let x = c * (1 - Math.abs((hp % 2) - 1));
  let rgb1;
  if (isNaN(h)) rgb1 = [0, 0, 0];
  else if (hp <= 1) rgb1 = [c, x, 0];
  else if (hp <= 2) rgb1 = [x, c, 0];
  else if (hp <= 3) rgb1 = [0, c, x];
  else if (hp <= 4) rgb1 = [0, x, c];
  else if (hp <= 5) rgb1 = [x, 0, c];
  else if (hp <= 6) rgb1 = [c, 0, x];
  let m = l - c * 0.5;
  return [
    Math.round(255 * (rgb1[0] + m)),
    Math.round(255 * (rgb1[1] + m)),
    Math.round(255 * (rgb1[2] + m)),
  ];
}

function rgbToHex(r, g, b) {
  return `#${String(r.toString(16)).padStart(2, "0")}${String(g.toString(16)).padStart(2, "0")}${String(b.toString(16)).padStart(2, "0")}`;
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5), 16),
  ];
}

function hexToHsl(hex) {
  let rgb = hexToRgb(hex);
  return rgbToHsl(...rgb);
}

function hslToHex(hsl) {
  let rgb = hslToRgb(...hsl);
  return rgbToHex(...rgb);
}

// Misc Functions
function random_color() {
  let hex = "#";
  const digits = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
  ];
  for (let i = 0; i < 6; i++) {
    hex += digits[Math.floor(Math.random() * 16)];
  }
  return hex;
}

function invert_color(hex) {
  let i_hex = "#";
  const digits = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
  ];
  const i_digits = digits.toReversed();
  for (let i = 0; i < 6; i++) {
    i_hex += i_digits[digits.indexOf(hex[i + 1])];
  }
  return i_hex;
}

function match_shade(hex) {
  let total = 0;
  const digits = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
  ];
  for (let i = 0; i < 6; i++) {
    total += digits.indexOf(hex[i + 1]) * ((i % 2) * 15 + 1);
  }
  if (127 >= total / 3) return "#ffffff";
  return "#000000";
}

function paletteToHTML(palette) {
  let container = document.getElementById("colors");
  container.replaceChildren();

  palette.forEach((color_) => {
    let element = document.createElement("h2");
    let hsl = hexToHsl(color_);
    const html_ = `HEX: ${color_} <br> RGB: ${hexToRgb(color_).join(", ")} <br> HSL: ${Math.round(hsl[0])}°, ${Math.round(hsl[1] * 100)}%, ${Math.round(hsl[2] * 100)}%`;
    element.innerHTML = html_;
    element.style.backgroundColor = color_;
    element.style.color = match_shade(color_);
    element.addEventListener("click", (e) => {
      navigator.clipboard.writeText(color_);
      element.innerHTML = html_ + "<br>Copied!";
      let interval = setInterval(function () {
        element.innerHTML = html_;
        clearInterval(interval);
      }, 3000);
    });
    container.append(element);
  });
  return palette; // returns hex
}

function createCSS() {
  /*
  :root {
    --primary-color: rgb(0, 0, 255);
    --accent-color: rgb(255, 255, 0);
    --dark-color:  rgb(0, 0, 127);
    --light-color: rgb(127, 127, 255);
    }
  */
  let css_root = ":root {";
  for (let i = 0; i < currentPalette.length; i++) {
    css_root += `\n\t--palette-color-${(i + 10).toString(36)}: ${currentPalette[i]};`;
  }
  css_root += "\n}";
  return css_root;
}

function copyCSS() {
  navigator.clipboard.writeText(createCSS());
}

function clamp(value, max_, min_) {
  return Math.max(min_, Math.min(value, max_));
}

// palette presets

palettes = [
  p_Random,
  p_Complementary,
  p_SplitComplementary,
  p_Triadic,
  p_Tetradic,
  p_Analogous,
  p_Monochromatic,
  p_Basic,
];

// 0 - Template
function p_Palette(hex) {
  let palette = [];
  for (let i = 0; i < 4; i++) {
    palette[i] = hex;
  }
  return paletteToHTML(palette);
}

// 1 - Random Palette
function p_Random(hex) {
  let palette = [];
  for (let i = 0; i < 4; i++) {
    palette[i] = random_color();
  }
  return paletteToHTML(palette);
}

// 2 - Complementary
function p_Complementary(hex) {
  let hsl = hexToHsl(hex);
  let palette = [];
  for (let i = 0; i < 2; i++) {
    let new_hsl = [...hsl];
    new_hsl[0] = (new_hsl[0] + i * 180) % 360;
    new_hex = hslToHex(new_hsl);
    palette[i] = new_hex;
  }
  return paletteToHTML(palette);
}

// 3 - SplitComplementary
function p_SplitComplementary(hex) {
  let hsl = hexToHsl(hex);
  let palette = [];
  for (let i = -1; i <= 1; i++) {
    let new_hsl = [...hsl];
    new_hsl[0] = (new_hsl[0] + 210 * i + 360) % 360;
    new_hex = hslToHex(new_hsl);
    palette[i + 1] = new_hex;
  }
  return paletteToHTML(palette);
}

// 4 - Triadic
function p_Triadic(hex) {
  let hsl = hexToHsl(hex);
  let palette = [];
  for (let i = -1; i <= 1; i++) {
    let new_hsl = [...hsl];
    new_hsl[0] = (new_hsl[0] + 120 * i + 360) % 360;
    new_hex = hslToHex(new_hsl);
    palette[i + 1] = new_hex;
  }
  return paletteToHTML(palette);
}

// 5 - Tetradic
function p_Tetradic(hex) {
  let hsl = hexToHsl(hex);
  let palette = [];
  for (let i = 0; i < 4; i++) {
    let new_hsl = [...hsl];
    new_hsl[0] = (new_hsl[0] + 90 * i + 360) % 360;
    new_hex = hslToHex(new_hsl);
    palette[i + 1] = new_hex;
  }
  return paletteToHTML(palette);
}

// 6 - Analogous
function p_Analogous(hex) {
  let hsl = hexToHsl(hex);
  let palette = [];
  for (let i = -2; i <= 2; i++) {
    let new_hsl = [...hsl];
    new_hsl[0] = (new_hsl[0] + 30 * i + 360) % 360;
    new_hex = hslToHex(new_hsl);
    palette[i + 2] = new_hex;
  }
  return paletteToHTML(palette);
}

// 7 - Monochromatic
function p_Monochromatic(hex) {
  let hsl = hexToHsl(hex);
  let palette = [];
  for (let i = 0; i < 5; i++) {
    let new_hsl = [...hsl];
    new_hsl[2] = (1 + 2 * i) / 10;
    new_hex = hslToHex(new_hsl);
    palette[i] = new_hex;
  }
  return paletteToHTML(palette);
}

// 8 - Basic
function p_Basic(hex) {
  let base = hexToHsl(hex);
  let accent = [(base[0] - 137.5 + 360) % 360, base[1], base[2]];
  let light = [base[0], base[1] * 0.5, clamp(base[2] * 1.5, 1, 0)];
  let dark = [base[0], clamp(base[1] * 1.5, 1, 0), base[2] * 0.5];

  let palette = [base, accent, light, dark].map((color) => hslToHex(color));
  return paletteToHTML(palette);
}
