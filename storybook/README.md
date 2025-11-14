````markdown
# Dance & Gemstones — Interactive Storybook

A small, child-friendly interactive storybook (static web page) designed for a 4.5-year-old. The story follows Luna, who dances and collects five magical gemstones. It's simple, colorful, and accessible, with voice narration and gentle sound effects.

Features:
- Three big dance moves to tap: Twirl, Jump, Clap.
- Each move has a chance to reveal a gemstone to collect.
- Large buttons and friendly narration (uses the browser SpeechSynthesis API).
- Progress is saved in localStorage so a child can continue later.
- No external assets or dependencies — runs in any modern browser.

How to use:
1. Open `index.html` in a modern browser (Chrome, Edge, Firefox, Safari).
2. Use the big move buttons or press 1 (Twirl), 2 (Jump), 3 (Clap) on your keyboard.
3. When a gem appears, tap it to collect. Collected gems appear in the inventory.
4. Toggle narration on/off or reset progress with the header buttons.

Customization ideas:
- Replace the dancer emoji/shape with a custom SVG illustration.
- Add images for each gemstone (swap the gem elements' contents).
- Add more moves and special mini-games (matching, color-sorting).
- Translate the narration text or replace with recorded audio files.

Files:
- index.html — main page and layout
- style.css — styling and animations
- script.js — interaction, narration, sounds, save/load
- README.md — this file

Accessibility:
- Buttons are large and labeled.
- Narration uses text-to-speech for children who prefer listening.
- Keyboard shortcuts (1,2,3) for the three moves.

If you'd like, I can:
- Add a printable certificate the child receives after collecting all gems.
- Replace speech synthesis with recorded voice lines (if you provide audio files).
- Add images and more playful animations.

Would you like me to commit these files to the repository (sarnewm-creator/Sarahs-test) as a new folder (e.g., /storybook/) so you can preview them on GitHub Pages?