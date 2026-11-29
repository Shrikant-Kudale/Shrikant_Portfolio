# Shrikant Subhash Kudale: portfolio

Static one-page site shown while the full portfolio is under maintenance.
Live at https://shrikantkudale.is-a.dev/

## Deploy

Commit these files to the root of the repository and push to `main`.
Vercel publishes them with no build step (`vercel.json` sets this).

## Photo, badge, resume

See `data/PHOTO-GUIDE.txt`. The photo is `data/profile.jpg` (7:9, 700 x 900 px).

## Gallery carousel

Photos live in `gallery/`, numbered in display order. After adding or removing any:

```
pip install pillow
python scripts/update_gallery.py
```

Then commit `gallery/` and `assets/gallery-list.js`.

* `scripts/build_gallery.py` is the carousel builder used on the GitHub profile. It still
  writes `assets/gallery.svg` if run.
* `js/carousel.js` ports its motion to the browser (same positions, scaling, fading,
  frame and 2 seconds per image) and adds pause, drag, swipe and enlarge.

## Edit

| What | Where |
| :--- | :--- |
| Text, links, skills, projects | `index.html` |
| Colours, fonts, warning light | `styles.css` |
| Typing line | `roles` list in `js/main.js` |
| Carousel speed | `SECONDS_PER_IMAGE` in `js/carousel.js` |
