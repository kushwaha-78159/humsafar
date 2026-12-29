**This website is made only for my wife, Hema, and is my personal site. Please do not use, copy, or reuse any part of it without my prior written permission.**

# Humsafar — A love story for Hema

A fully animated, English-language Next.js gift website for Hema. The home page includes a love letter, a private-in-this-browser photo scrapbook, promises, the recurring 29th celebration, and a first-anniversary countdown. The dedicated `/for-hema/` page opens a personal note and an animated heart shower.

- **Live site:** [https://humsafar-bvjdybwt.manus.space](https://humsafar-bvjdybwt.manus.space)
- **Public GitHub repository:** [github.com/kushwaha-78159/humsafar](https://github.com/kushwaha-78159/humsafar)

The live site is already published at the link above. Running this project in Codespaces starts a development preview only; it does not republish or change the live site.

## Run in GitHub Codespaces

1. Open the [Humsafar repository](https://github.com/kushwaha-78159/humsafar) while signed in to GitHub.
2. Select **Code → Codespaces → Create codespace on `main`**. The included `.devcontainer/devcontainer.json` selects Node.js 22, installs the pinned pnpm version and project dependencies, and forwards port `3000`. Wait for the initial container setup to finish.
3. In the Codespaces terminal, start the site:

   ```bash
   corepack pnpm dev
   ```

4. Open the **Ports** tab and choose **Open in Browser** for port `3000` (Codespaces may open it automatically). The dedicated letter page is at `/for-hema/`.

The dev container automatically runs `corepack pnpm install --frozen-lockfile` after it is created. If you need to install dependencies again, run that command in the terminal. To stop the preview, stop the Codespace from its menu.

### Check and build

```bash
corepack pnpm check
corepack pnpm build
```

The build creates a static site in `out/`. The repository does not configure automatic deployment; choose and configure a host separately if you want a new deployment.

## Make it yours

Use **Make it yours** on the site to edit names, the relationship start date, the hero line, letter, promises, and photo captions. The date defaults to **September 29, 2026**, inferred from the note that three months were complete on December 29, 2026; change it in the customizer if that year is not right. With that assumption, the first anniversary is September 29, 2027.

Photos selected in the customizer are resized and saved in that browser's IndexedDB; they are not uploaded by the app. The **Backup** download contains settings and compressed photos, so keep it private. To intentionally include photos for visitors, a backup can be used as `public/story-seed.json`, but **that publishes the photos**: anyone able to access the public repository or site can view and save them. This starter contains no couple photos (`memories` is empty). Do not commit private photos, backups, or credentials to this public repository.

The decorative watercolor artwork currently loads from Manus project storage. If you later move the site to unrelated hosting, copy the artwork into `public/` and update its path in `app/page.tsx`.

## License and personal use

All rights are reserved; this project is not open source and is not offered for reuse. See [`LICENSE`](LICENSE). Third-party dependencies and separately hosted assets remain subject to their respective owners' terms.
