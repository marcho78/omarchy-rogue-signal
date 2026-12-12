# Sharing Rogue Signal

- **[rs.devsecai.sh](https://rs.devsecai.sh/)** opens the full game menu. Use this link when players have a desktop browser, keyboard and mouse.
- **[App Portfolio](https://devsecai.sh/app/rogue-signal)** has the game description, six screenshots and Play and Source links. Both the portfolio and the direct game link use the same DevSecAI preview card.
- **[GitHub Pages](https://marcho78.github.io/omarchy-rogue-signal/)** offers the offline download, artwork and original illustrated link previews.

## Pick an image

| Destination | File | Composition |
| --- | --- | --- |
| X or GitHub repository preview | [1280 × 640 JPEG](docs/social/rogue-signal-x.jpg) | The title and Omarchy glyph sit to the left of the android. |
| Apple Messages and Open Graph | [1200 × 630 JPEG](docs/social/rogue-signal.jpg) | The centered android keeps its visor visible in a square crop. The page supplies the title separately. |
| Instagram feed | [1080 × 1350 JPEG](docs/social/rogue-signal-feed.jpg) | A 4:5 poster with the skyline and game title. |
| TikTok photo or Instagram Story | [1080 × 1920 JPEG](docs/social/rogue-signal-story.jpg) | A 9:16 composition with space above the title and below the credit. |

For the illustrated previews on X or Messages, paste the GitHub Pages link. That page offers the system share sheet when supported and a copy action where clipboard access is available. On Instagram and TikTok, upload the appropriate JPEG directly for control over the composition. Add the share link wherever the posting interface allows it. Apps can crop images, reuse cached cards or omit previews.

Suggested alt text for the posters is “A rogue android with a glowing red visor stands over Omarchy's neon skyline at sunset. Rogue Signal by DevSecAI.”

## Publish and check

Vercel builds the game with `node build.mjs` and serves `dist/` at `https://rs.devsecai.sh/`. The hosted entry uses [web-head.html](src/web-head.html) and separate game scripts. The Game Vibes and offline builds keep the scripts inline. When the App Portfolio card changes, use its new versioned image URL in both preview tags in the web head.

[GitHub Pages](https://docs.github.com/en/rest/pages/pages) serves the `/docs` folder on `main`. After changing the game or its share metadata, run `node build.mjs` and `node --test`. Commit both HTML builds. Pushing to `main` updates the site.

The GitHub repository URL has a separate [social preview setting](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview). Under **Settings → General → Social preview → Edit**, upload `docs/social/rogue-signal-x.jpg`. This setting only affects the repository link.

## Maintain the cards

- Keep the static Open Graph and X metadata in [docs/index.html](docs/index.html). The build copies it into both playable files. Use public HTTPS URLs for the canonical page and both images. Update those URLs, repository links and the publisher target when hosting a fork.
- The page includes a [180-pixel Apple touch icon](docs/social/apple-touch-icon.png). Its small initial HTML and script-independent metadata follow [Apple's Messages preview guidance](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages).
- After changing a card, give the new image a distinct filename, update the references and [sharing tests](tests/sharing.test.cjs), then run `node build.mjs` and `node --test`. Check the published URL in a private draft before posting.
