# IronHorn Scripture

**IronHorn Scripture** is a lore-driven, atmospheric static website presenting a fictional industrial–mythic universe of machines, doctrines, factions, and forbidden technology.

Built with **HTML, CSS and plain JavaScript**, the site emphasizes storytelling, typography, and visual immersion rather than functionality or commerce.

---

## 🌌 Concept & Theme

IronHorn Scripture explores a world where machines are not merely built — they are *recorded, archived, and revered*.  
Each section of the site functions as a fragment of a greater archive, documenting mechs, turbines, doctrines, relics, and factions that shape the Iron Wastes.

The tone blends:
- Industrial science fiction  
- Mythic doctrine  
- Military archival language  

This project is intended as a **world-building showcase** and **visual narrative experiment**.

---

## ✨ Features

- Fully static: open `index.html` and it runs. No database, no build step, no outside requests
- A pinion that rolls along the navigation rack as the page scrolls
- Moving diagrams: Titan-X drawn to scale with adjustable wind, a flight profile, a meshing gear train, a crystal lattice that is melted, assembled and lit as you scroll the Foundry
- SERAPHIM-01 can be pushed. It does not fall
- Layouts for phone, tablet and desktop, with a working mobile menu
- Installs as an app on phone and desktop, and works offline once opened. The installed app opens through a pair of toothed doors; a browser tab goes straight to the page
- Respects the reduced motion setting

---

## 🗂️ Sections Overview

### 🛡 Hero Archive
Introduces the featured unit **BCF-09 “Sky Warden”**, establishing tone, scale, and mythos.

### 🌪 Archive (Titan-X)
A monolithic wind turbine treated as an ancient industrial sentinel.

### 📁 Dossiers
Classified files documenting machines, origins, status, and purpose.

### 🔥 The Foundry
Industrial sanctum showcasing the machinery responsible for creation and awakening.

### 📜 Scripture
Doctrine and recorded warnings surrounding autonomous constructs such as **SERAPHIM-01**.

### 🧿 Relics
Forbidden or sealed artifacts recovered from failed or unstable designs.

### ⚔ Factions
Power blocs defining the political and mechanical landscape of the world.

---

## 🧱 Tech Stack

HTML, CSS and plain JavaScript. No frameworks. Fonts (Cinzel, Cormorant Garamond, IBM Plex Mono) are served from `assets/fonts`, under the SIL Open Font License.

---

## 📂 Project Structure

```
index.html            content and diagrams
ironscripture.css     look and layout
ironscripture.js      everything that moves
app.js                offline setup, and the opening doors of the installed app
sw.js                 keeps the offline copy; list new artwork in it
manifest.webmanifest  name, icon and colors of the installed app
assets/icons/
assets/images/        artwork the page uses (WebP)
assets/originals/     untouched source artwork, not loaded by the page
assets/fonts/
```

---

## 🚀 Getting Started

```bash
git clone https://github.com/Bryne206/IRON_SCRIPTURE_PROJECT.git
```

Then open `index.html` in a browser.

## 🎨 Customization

- Change lore text in `index.html`
- Change colors and fonts in the `:root` block at the top of `ironscripture.css`
- Replace artwork in `assets/images`

## 🛠 Acknowledgements

- The HELION plate is adapted from a cutaway of the Bristol Hercules drawn by J. H. Clark for *The Aeroplane*
- The Gravewalker Rig is a collage of the site's other machines
