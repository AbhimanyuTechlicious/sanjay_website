# Sanjay Soni – Portfolio Site

A static site made of plain HTML, CSS and JS. There's no build step. Everything that goes live is in `dist/`.

```
dist/
  index.html      ← the page
  css/v2.css      ← styles
  js/v2.js        ← video player, year tabs, menus
  images/v2/      ← images (WebP) and video posters
  fonts/          ← Selawik font
```

## Videos
The two About videos aren't in this folder. They play from online links set in `dist/index.html`:
- About → Highlights tab: `src="https://sanjaysonistorage.blob.core.windows.net/video1/Highlight.mp4"`
- About → Year tabs: `src="https://sanjaysonistorage.blob.core.windows.net/video1/Collage_Long_video.mp4"`
- Demos → Industry tabs: `src="media/industry-v7/Industry_Video_V7.mp4"` (this one is in the site folder, `dist/media/industry-v7/`; a 720p MP4 that every browser plays, no separate streaming files; nothing on Blob)
- Journey page → Demos: eight parts in `dist/media/journey/` (`part-1.webm` is Retail, the others are named after their part). `data-start`/`data-end` on each card give the same part in the Industry video, for browsers without WebM.

Each About video also has a streaming (HLS) version, set by `data-hls="..."` next to its `src`. iPhone, iPad and Mac Safari play it: it starts instantly and moves up to 1080p as the connection allows. Other browsers play the file in `src`.
- 360p is part of this site, in `dist/media/<video>/` (fast from anywhere, so playback starts at once). It is deployed with the site.
- For the two About videos, 480p, 720p and 1080p stay on Blob: `video1/hls/highlight/`, `video1/collage-long/`.
- `dist/media/<video>/master.m3u8` lists all four: 360 by file name, the rest by their Blob links.
- Watch the size of `dist` (~258 MB now; the hosting plan allows 500 MB): the deploy upload has to finish within about 2 minutes.
- When you replace a video, make its streaming files again (ffmpeg, HLS) and update `data-hls`.

To use a different video, replace that `src="..."` link in `index.html` with the new video link, then deploy.

Each tab jumps to a set time (in seconds) in its video. These times are in `index.html`:
- Year tabs: `data-year-start` on each year button, plus `data-year-segments` on the player.
- Industry tabs: `data-industry-start` on each industry button, plus `data-industry-segments` on the player.

The times match the current videos. If you replace a video, update its times to match where each year or section starts in the new one.

## Images
Photos, backgrounds and posters in `dist/images/v2/` are WebP; icons are SVG. The original JPG/PNG files are in `image-originals/`, which is not deployed. To add an image, convert it first:
```
cwebp -q 86 -m 6 -sharp_yuv -metadata icc -resize 1120 0 photo.jpg -o dist/images/v2/photo.webp
```
Quality comes first (`-q` 82 to 94). `-resize 1120 0` is the width for highlight cards (use 1920 for video posters, 800 for the portrait, 960 for journey cards, 1920 for the large journey photos). Never enlarge: leave out `-resize` if the original is narrower. For dark gradient backgrounds use `-q 94` with no resize. After replacing an image under the same name, raise its `?v=` number in the HTML/CSS so browsers fetch the new one.

## Security headers
`dist/staticwebapp.config.json` tells browsers to load scripts, styles, images and videos only from this site, and videos also from the Blob address. If you add something from another address (a video host, analytics, an embed), add that address to `Content-Security-Policy` there, or it won't load. Inline `<script>` blocks and `style="..."` attributes don't work either: put code in `js/` and styles in `css/`. A local preview doesn't apply these headers, so check on the deployed site.

## Preview locally
Open `dist/index.html` in Chrome, or run:
```
cd dist
npx serve .
```

## Deploy
Requirements: Node.js 18+ installed.

Run this from this folder (the one that has `README.md` and `dist/`):
```
npx @azure/static-web-apps-cli deploy ./dist --deployment-token YOUR_TOKEN --env production
```
Get the token from the team member who has it. Replace `YOUR_TOKEN` with it, and keep it private: never commit it or paste it into chats.

When the command finishes, it prints the live URL. Open it and hard-refresh (Cmd+Shift+R) to check.

## Making changes
- Edit `dist/index.html`, `dist/css/v2.css` or `dist/js/v2.js` directly.
- After changing CSS or JS, bump the `?v=...` number on the `v2.css` / `v2.js` links in `index.html` so browsers load the new file.
- Then deploy again.
