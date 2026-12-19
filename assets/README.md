# Media & Customization Assets

## 1. Guest Invite Codes (`guests.json`)
Edit `guests.json` in the project root.
- **Keys must be strictly lowercase** (e.g., `"dhrumil"`, `"unnati"`).
- Direct invite links support `?code=<lowercase-code>` (e.g., `https://your-site.com/?code=dhrumil`).

## 2. Images (`assets/images/`)
- `bride.jpeg` & `groom.jpeg` — Real portraits displayed in the Hero section.
- `couple.jpeg` — Real couple photo featured in the Hero centerpiece (you can also drop `couple-photo.jpg/.png` to override it).
- `bride_namaste.png` & `groom_namaste.png` — Transparent PNG fallbacks for the Namaste welcome overlay.
- `mandala-gold-clean.png` — Transparent golden paisley mandala used in the orbital backdrop and spinning `MusicToggle`.

## 3. Videos & Audio (`assets/videos/` & `assets/audio/`)
- `assets/videos/bride&groom_namaste.mp4` — Played with transparent exterior background in the Curtain Reveal overlay.
- **Event Video** (drop this filename in `assets/videos/` and it automatically activates inside the wedding card):
  - `day1-wedding.mp4` (or `.webm` / `.mov`) — Shubh Vivah & Hast Melap (15th Feb 2027)
- **Background Music (`assets/audio/`)**:
  - `wedding-music.mp3` — Main background music (Guest Gate, Welcome, Hero, Blessings, RSVP).
  - `event-music.mp3` — Itinerary background music (crossfades in from `0:00` while viewing the Wedding Itinerary section).

## 4. Sacred Icons & Website Tab Icon (`assets/icons/`)
- `favicon.png` (or `.jpg`, `.jpeg`, `.webp`, `.svg`, `.ico`) — Custom browser tab icon (auto-detected; defaults to `sathiya.svg` until uploaded).
- `ganesha-idol.jpg` — Left Sacred Header idol (`|| Shree Ganeshay Namah ||`)
- `sathiya.svg` — Center Sacred Header animated Sathiya
- `shreenathji-idol.jpg` — Right Sacred Header idol (`||Shreenathji Prasannostu ||`)

## 5. Collecting Guest Blessings (Typed, Audio & Video)
- Guest submissions from the **Blessings** section (`POST /api/blessings`) are saved automatically in `collected-blessings/blessings.json` and `collected-blessings/media/`.
- **View All Collected Blessings**: Open `?host=blessings` (e.g., `http://127.0.0.1:5173/?host=blessings`).
- **Production Node Hosting**: Run `npm run build` then `npm run serve:blessings` (`server/blessings-server.mjs`).
- **Static CDN Hosting**: Set `VITE_BLESSINGS_WEBHOOK_URL` in `.env` (or edit `src/data/blessingsConfig.js`) to point to your cloud endpoint.
