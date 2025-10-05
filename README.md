# Matching Game

A simple card matching game built with React and Vite.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Add your image pairs to the `public/images` directory following the conference/session structure:
   ```
   public/images/
   ├── 2024-october/                             # Conference folder (year-season)
   │   ├── saturday-morning/                     # Session folder
   │   │   ├── 1-text.png                        # Text card for pair 1
   │   │   ├── 1-image.png                       # Image card for pair 1
   │   │   ├── 2-text.png
   │   │   └── 2-image.png
   │   ├── saturday-afternoon/
   │   └── ...
   │
   └── manifest.json                             # Auto-generated manifest (do not edit by hand)
   ```

   The number prefix (1, 2, etc.) determines which cards are pairs within a session.

3. Start the development server (this will automatically generate the card manifest):
```bash
npm run dev
```

## How to Play

1. Select a conference and session from the dropdown menus
2. The game displays two grids of cards - one for text cards and one for image cards
3. Click a card in either grid to reveal it
4. Find its matching pair in the other grid
5. When a correct pair is found, both cards will disappear
6. Continue until all pairs are matched

## Adding A New Conference Session

1. Create a conference directory in `public/images/` using the `year-season` format (e.g., `2025-october`).
   - The season should be lowercase (`april`, `october`, etc.).
   - The directory name is converted to a friendly title automatically (e.g., `2025-october` → `October 2025`).

2. Inside the conference folder, add subdirectories for each session (`saturday-morning`, `sunday-afternoon`, etc.).
   - Session folder names are also converted to titles in the UI.

3. Add image pairs to each session directory following the naming convention:
   - Text cards: `X-text.(jpg|jpeg|png)` (e.g., `3-text.png`).
   - Image cards: `X-image.(jpg|jpeg|png)` (e.g., `3-image.png`).
   - The number `X` must match between paired files.

4. Run the manifest generator to update the card list:
```bash
npm run generate-manifest
```

5. Refresh your browser - the new conference/session will appear in the selectors.

## Building for Production

To build the game for production:
```bash
npm run build
```

This will automatically generate the manifest and optimize the game for production use.
