# nikoskanistras.com

The photography portfolio of Nikos Kanistras. A plain HTML/CSS/JavaScript
site, published with GitHub Pages. There is nothing to install or build:
what is in this folder is what the visitor gets.

## How the site is organised

```
index.html                  Homepage (full-screen slideshow)
stories.html                List of stories
story_*.html                One page per story
reportage.html              Wall of photos
tearsheets.html             Where the work was published
about.html                  Biography and contact
story_template.html         Copy this to start a new story (never linked)
404.html                    Shown for any address that does not exist

sitemap.xml                 List of pages for Google (add every new page)
robots.txt                  Tells search engines what they may visit
favicon.svg / .ico          The small icon on the browser tab
apple-touch-icon.png        The icon when saved to a phone's home screen

css/main.css                ALL the styling (table of contents at the top)
js/header.js                Builds the header, nav and footer on every page
js/lightbox.js              The full-screen photo viewer (Reportage + stories)
js/carousel.js              The homepage slideshow

fonts/                      The site's fonts (3 small files, see "Fonts" below)

images/
  <portrait>.jpg            The About portrait (original, 2000 px) ...
  700/ 1100/ 2000/          ... and its three smaller copies, same file name
  homepage_carousel/        Slideshow photos: originals here,
    1100/ 2000/             copies in these sub-folders (same file names)
  reportage/                Reportage wall: originals here,
    700/ 1100/ 2000/        copies in these sub-folders
  stories/<story-name>/     One folder per story: originals here,
    700/ 1100/ 2000/        copies in these sub-folders
  tearsheets/               Scans of published pages (one file each,
                            no sub-folders: sizes come later)
  share/                    The 1200 x 630 link-preview cards
```

The original photo stays where it is and keeps its name. Every smaller
copy has **exactly the same file name** in a sub-folder named after its width.

## Exporting photos from Lightroom Classic

The site serves each photo in three widths so a phone downloads a small
file and a big screen a large one. Make three export presets once, then reuse them.

| Preset | Long edge | JPEG quality | Sub-folder |
|---|---|---|---|
| Site 700  | 700 px  | 75 | `700`  |
| Site 1100 | 1100 px | 78 | `1100` |
| Site 2000 | 2000 px | 80 | `2000` |

For every preset: Image Format JPEG, Color Space sRGB, Resize to Fit
**Long Edge**, "Don't enlarge" ticked, Sharpen for Screen (Standard),
Metadata "Copyright & Contact Info Only" with "Remove Person Info" and
"Remove Location Info" ticked (never "All Metadata"), and "Put in Subfolder"
set to the sub-folder name above. Export to the folder that holds the originals
(for Reportage: `images/reportage/`), so the sub-folders appear next to them.
Select the photos and run **File > Export with Preset** three times
(or Lightroom's multi-batch export, which does all three in one go).

Slideshow and story covers do not use the 700 copy, but making all three is harmless.

The three presets work by **long edge**, so they also suit the About portrait, which is
upright (1333 x 2000). Its copies come out 467, 733 and 1333 px *wide*, and `about.html`
already lists exactly those widths. Folder names still follow the preset: `700`, `1100`, `2000`.

### Share cards (link previews)
Crop the chosen photo to 1200 x 630 (in Lightroom: Crop, aspect 1200 x 630, and move the frame
yourself so nothing important is cut; an upright portrait loses most of its height, so pick a
landscape photo for the About card if you can), JPEG, under about 250 KB, and put it
in `images/share/` with the same file name as the page refers to.

## Fonts

The fonts are files in `fonts/`, not loaded from Google. The `@font-face` rules are at the
top of `css/main.css`. There are three small "variable" font files (one file holds several
weights), trimmed to Latin letters only (English, German, French, Spanish...; a Greek or
Cyrillic letter would show in a fallback font):

```
fonts/inter.woff                          text, weights 300 to 500     (51 KB)
fonts/cormorant-garamond.woff             headings, weights 400 to 600 (45 KB)
fonts/cormorant-garamond-italic.woff      italic headings, weight 400  (31 KB)
fonts/Inter-OFL.txt, Cormorant-OFL.txt    the licences (keep them next to the fonts)
```

Both families are free under the SIL Open Font License, which allows this use as long as the
licence files stay with the fonts. The files were made from the Google Fonts downloads of
Inter and Cormorant Garamond. To change a font later, send me the download and I will trim it again.

If a font file is missing, the site still works: the browser shows a similar system font.
Drop your pages on `_tools/photo-tool.html` to check that all three are there.

### Before you upload
Export the photos first, then open `_tools/photo-tool.html` and drop your
`.html` pages onto "Check my files": it lists every missing or wrongly sized
file. Upload everything in one commit. If the pages go live before the photos
exist, images will break.

Every page has a comment at the top saying what it is, and a comment above
each block saying how to copy it.

## Common jobs

For every photo job below, the easiest way to get the markup is
`_tools/photo-tool.html` (double-click it): pick the kind of photo, type the
file name and alt text, and paste the block it writes.

### Add a photo to the homepage slideshow
Open `index.html`, copy one `<img class="slide">` block, change `src` and
`alt`. Keep `is-active` on the first slide only.

### Add a photo to Reportage
Put the file in `images/reportage/`. In `reportage.html` copy one
`<a class="reportage-image">` block, set `href` and `src` to the file, and
write an `alt`. Fill `reportage-caption` if you want a caption; to leave it without a
caption, keep the tags completely empty (`<span class="reportage-caption"></span>`,
not even a space between them).

### Add a tearsheet
Put the image in `images/tearsheets/` (a single file; no resized copies yet). In `tearsheets.html` copy one
`<a class="tearsheet">` block. No article link? Delete the `href`, `target`
and `rel` lines and the card is simply not clickable.

### Add a new story
1. Put the photos in `images/stories/<story-name>/`.
2. Copy `story_template.html` to `story_<story_name>.html`.
3. Replace every `EDIT:` in the copy (this includes the SEO block in the
   `<head>`) and **delete the `noindex` line**.
4. Copy a `story-listing` card in `stories.html` and match its title,
   subtitle and place/date to the story cover.
5. Add the new page to `sitemap.xml` (copy a `<url>` block).

### Change the navigation or footer
Edit `js/header.js`. It is the only place.

### Change colours, fonts or spacing
Edit `css/main.css`. The colours and fonts are named values at the top
(section 1). Change one and the whole site follows.

## SEO: how the site appears in Google and when shared
Every page has an SEO block in its `<head>`, with a comment explaining each
part. It sets:
- the **title** and **description** shown in Google results (the description
  should be 120 to 160 characters and different on every page);
- the **canonical address**, so `/about` and `/about.html` count as one page;
- the **share card** (Open Graph / Twitter) shown when a link is pasted into
  WhatsApp, LinkedIn, Facebook, Slack, iMessage and so on;
- **structured data** (JSON-LD), which tells search engines who you are and
  what each page is.

Other things that matter:
- **Alt text.** Every photo needs one plain sentence saying what it shows.
  The Reportage and homepage alt texts were written from the place, event
  and date in the file names. Please read them and improve any that do not
  describe the picture.
- **One main heading per page.** The homepage has a hidden one for search
  engines.
- **File names.** A descriptive file name helps Google Images
  (`20241007-AthensGR-Demo-...jpg` is good). Name new story pages after the
  story (`story_tempi_crash.html`), not `story_1.html`.
- **Unfinished pages** keep the `noindex` tag and stay out of `sitemap.xml`.
- **AI crawlers.** `robots.txt` contains an optional block, switched off,
  that asks AI-training crawlers to stay away. Remove the `#` signs to turn
  it on. It is a polite request, not a lock.

### After the site is live (one time)
1. In GitHub: Settings, Pages, tick **Enforce HTTPS**.
2. Add the site to **Google Search Console** (search.google.com/search-console)
   and submit `https://nikoskanistras.com/sitemap.xml`. Do the same in
   **Bing Webmaster Tools**.
3. Check a page with Google's **Rich Results Test** to confirm the structured
   data is read.
4. Paste a link into the **Facebook Sharing Debugger** and **LinkedIn Post
   Inspector** to see (and refresh) the share card.

## Screen sizes
The site adapts to three sizes. The numbers are in `css/main.css` (see the
note at its top):

| Size    | Screen width     | What changes |
|---------|------------------|--------------|
| Desktop | above 1100px     | the base design |
| Tablet  | 701px to 1100px  | content a little wider, Reportage in 2 columns, About stacks photo above text |
| Phone   | up to 700px      | content uses the full width, one-line nav, Reportage in 1 column, left-aligned text, bigger tap areas |

Phones held sideways also get a shorter header. Hover effects (zoom, fade)
only happen on devices with a mouse, so a tap on a phone never leaves
something stuck half-faded.

To check a page at different sizes without a phone: in Chrome press F12,
then Ctrl+Shift+M (Cmd+Shift+M on Mac) for the device toolbar.

## Previewing before you publish
Opening the HTML files by double-click works for a rough look, but some
things (fonts, links) behave differently. For a faithful preview, open a
terminal in this folder and run:

```
python3 -m http.server 8000
```

then visit http://localhost:8000 in a browser. Stop it with Ctrl+C.

## Publishing
Commit and push to the branch GitHub Pages serves. The site updates in a
minute or two.

## Conventions
- File names: lowercase, underscores for story pages (`story_tempi_crash.html`).
- Photo file names: keep the date-first pattern
  (`20240413-BerlinDE-Demo-0263.jpg`). Avoid spaces and accents.
- Every image gets an `alt` text: one plain sentence saying what is in it.
- Code style: 2-space indentation, double quotes, and a comment above every
  block that explains what it does and why.
