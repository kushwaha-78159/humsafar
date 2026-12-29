# Architecture & Design — My Love, Our Story

## Product and structure
A private-feeling, browser-first love-story gift for the user's wife Hema. The Next.js App Router serves a long-form scrapbook at `/` and a dedicated interactive love-letter page at `/for-hema`. User-editable name, note, promises, relationship date, and photos remain in IndexedDB in the current browser; JSON backup/restore supports portability and `public/story-seed.json` can be used for a prepared static gift. Older backups without a date use the current default. Migrate exact old starter copy only; do not overwrite user-authored text. Browser-local photos are not automatically present on a recipient's device.

The site is frontend-only, exports statically to `out/`, and uses the existing Webdev Preview on port 3000. Do not enable a server, account, or database. The image assets use Manus-managed public storage; if the project is moved to unrelated static hosting, copy them into `public/` and update their paths.

## Design movement
Romantic animated scrapbook meets an intimate pink love-letter reveal: heirloom paper and rosewater tones, layered hearts, and cinematic but gentle motion.

## Core principles
1. Put the real relationship and Hema's name first without inventing private memories.
2. Preserve the existing customizer, photo workflow, monthly tradition, milestone, and backup behaviors.
3. Use motion everywhere as a visual thread—ambient hearts, floating sparkles, soft entrances, and confetti—but never as a barrier to reading or navigation.
4. Keep the experience romantic, polished, keyboard-friendly, mobile-first, and responsive to reduced-motion preferences.

## Color philosophy
Move the existing ivory scrapbook toward a warm pink/rose palette: porcelain blush backgrounds, soft rose cards, vivid petal-pink accents, and deep berry text for readable contrast. Use lighter gold only as a keepsake highlight. The signature color shifts to **Hema rose** (`#d4477d`).

## Layout paradigm
Keep the asymmetric home scrapbook, but connect it to an immersive, centered love-letter route for Hema. The dedicated page uses a layered rose-pink atmosphere, animated orbit heart, floating heart field, an interactive letter reveal, and a clear return-to-story link. Main milestones and vows retain their editorial layouts.

## Signature elements
- Pink outline hearts and seal motifs orbiting the main message.
- Paper cards and romantic keepsake framing carried over from the original scrapbook.
- A bold, luminous Hema-specific love statement on the dedicated page.

## Interaction and animation
The home page links to `/for-hema`; the dedicated page reveals a personal romantic note and can launch a one-shot heart burst. Existing letter, vows, monthly 29th celebration, first-anniversary countdown, and photo manager remain interactive. A shared `IntersectionObserver` reveals key sections/cards as they enter view and a restrained progress line tracks reading. CSS keyframes and small React state provide heart drift, orbit, glow, and celebrations; do not autoplay audio. Keep motion purposeful and provide `prefers-reduced-motion` fallbacks that still expose all content and interactions.

## Typography
Use DM Sans for body copy and Playfair Display for editorial headlines and letter accents, with comfortable line-height and high contrast.

## Brand essence and voice
**Positioning:** A one-of-one digital love letter from a husband to Hema, with space for their real photos and shared story. **Personality:** tender, celebratory, keepsake-like.

**Voice:** affectionate, direct, English; use Hema's name without fabricating memories.
- “Every 29th, we celebrate us.”
- “Hema, I choose you—again and again.”

## Wordmark & mark
Keep the “My Love” serif wordmark on the scrapbook and use a rose-heart seal as the visual signature on the Hema page.
