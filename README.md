# Xavi's Taco Shop: Website

Authentic Mexican taco catering, Reno, NV · Instagram [@xavistacoshop](https://www.instagram.com/xavistacoshop/) · TikTok [@xavis.taco.shop](https://www.tiktok.com/@xavis.taco.shop)

Static site (HTML/CSS/JS, no build step). Deploy on Vercel: import the repo, framework preset **Other**, no build command, output directory `/`.

## Files
- `index.html`: all page sections
- `styles.css`: styles (colors from the logo: cream, olive, red, black)
- `script.js`: taco bar builder, gallery filter/lightbox, booking form
- `assets/img`, `assets/video`: logo, photos, event videos

## Booking form
Submissions are emailed to `xavistacoshop@gmail.com` through FormSubmit (free).
**The first submission sends an activation email to that inbox. Click "Activate" once** and every request after that arrives automatically.
To change the address, edit `BOOKING_EMAIL` at the top of `script.js`.
If sending fails, the form opens the visitor's email app with everything filled in.

## Easy updates
- **Pricing:** search `PRICING:` in `index.html` and replace "Coming soon" in each plan.
- **Owner bio:** search `BIO:` in `index.html`.
- **Gallery:** search `To add more:` in `index.html`. Copy a `<figure>` block, drop the photo in `assets/img/`, and set `data-cat` to `food` or `events`.
- **Reels:** search `To add a reel:` in `index.html`. Copy an `<article class="reel">` block and put the .mp4 and a poster .jpg in `assets/video/`.
