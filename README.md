# Sososha

A static site for an independent Paris creative studio. The project uses HTML, CSS and vanilla JavaScript. Photography, Geist and the Phosphor icons are served locally. Font and icon license notices are in `assets/`.

## Preview and publish

Open `index.html` or run `python -m http.server 3000` in the extracted folder, then visit `http://localhost:3000`. Upload the folder contents to the root of a static host and configure the host to serve `404.html` for missing pages.

Update the social preview image URL in `index.html` to the full URL of `assets/hero.webp` on your published domain. The Privacy and Terms links open sections in `website-info.html`.

## Portfolio and contact

Concept titles, photographs and descriptions are in `index.html`. Each concept opens in a reader with previous and next controls. The concept descriptions remain available as expandable articles when JavaScript is disabled.

The enquiry form validates and reviews details in the browser. Visitors can copy the text or open a draft to `contact@so-sosha.com` and send it from their own email app.

Site motion follows the visitor’s reduced motion preference.
