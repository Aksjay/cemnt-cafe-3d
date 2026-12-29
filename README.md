# CEMNT — 3D Interactive Edition

Upgraded **Three.js / WebGL** interactive edition of the **CEMNT** café website (BNR Hills, Hyderabad), built to sit alongside the clean base edition with **$0/month static hosting** and full mobile compatibility.

## Both Editions Side-by-Side
- **3D Interactive Edition (this repo):**
  - Repository: https://github.com/Aksjay/cemnt-cafe-3d
  - Live Preview: https://aksjay.github.io/cemnt-cafe-3d/
- **Base Edition (clean classic version):**
  - Repository: https://github.com/Aksjay/cemnt-cafe
  - Live Preview: https://aksjay.github.io/cemnt-cafe/

## Interactive 3D Visuals Included
All scenes use lightweight procedural Three.js (`r188`) geometry with `IntersectionObserver` pausing so off-screen scenes consume **0% GPU** on mobile devices:
1. **Interactive 3D Cobalt Spiral Staircase** (`index.html#staircase3d`) — Orbit drag, scroll-linked tilt, board-formed concrete shadows, and espresso counter scale model.
2. **Interactive 3D Drink Viewer** (`menu.html#drink3d`) — 360° fluted glass on raw concrete & cobalt coaster with smooth live morphing between **Vietnamese Phin Iced Coffee**, **Ceremonial Matcha Latte**, **Strawberry Matcha Layered**, and **18-Hour Cold Brew**.
3. **3D Brutalist Concrete Monolith Logo Card** (`about.html#monolith3d`) — Hover tilt & 360° flip between the cobalt front plate and engraved BNR Hills coordinate back plate.
