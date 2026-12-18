# Mohammad Kashif Hussain

Static portfolio for [kashifhussaintech.github.io](https://kashifhussaintech.github.io/). Open `index.html` or serve this directory with `python -m http.server 8000`. GitHub Pages can serve the root of `main` after review and merge. No build or package install is needed.

## Contact and portrait

- Both `data-email` links in `index.html` work without JavaScript. Keep their text and mailto URLs in sync. The `EMAIL` constant reads the Contact link for Hire me drafts. If removing the address, clear and hide both links to use LinkedIn instead.
- The embedded transparent 280 × 580 PNG and signature crop come from the owner's photo. The cutout was made offline with a seeded OpenCV GrabCut mask, component filtering and edge cleanup. The browser samples it every three pixels. The original JPEG is not published.
- The canvas handles touch and pointer interaction, caps the pixel ratio at two, and pauses when settled or offscreen. Reduced motion skips the intro, smooth scrolling, reveals and interactive effects.

## Motion

`motion.js` progressively enhances native navigation. It uses integrity-checked CDN releases of [Lenis](https://github.com/darkroomengineering/lenis) and [GSAP](https://github.com/greensock/GSAP). The entrance and buttons are vanilla interpretations of [React Bits](https://github.com/DavidHDev/react-bits) BlurText and Magnet. [Vanta NET](https://github.com/tengbao/vanta) and Three.js load at Contact on eligible desktops. The effects can fail independently of the content, contact dialog and particle canvas.

Check keyboard navigation, focus return after Escape, card scrolling, local time, and reduced motion before merging. Test at 360px as well as desktop width.

## Terminal mode

Use **Open terminal** or press Enter on the page. Press j/k to select files, Enter to read, : to type, or Escape to return to the main page. Commands include help, whoami, projects, skills, experience, documents, contact, theme and q. No user input is executed. The project, training and download panels use the same HTML as the main page.

The keyboard and ASCII eye in watch.js and the eight additional palettes in schemes.js adapt [Pavan Joshi's developer portfolio template](https://github.com/pavanjoshi914/dev-portfolio-template/tree/5ab02d3732f9ad7c8ed53882813d2f387aa27bb6), under the [MIT license](TEMPLATE-LICENSE.txt). The activity panel uses a dated snapshot of Kashif’s public GitHub contribution calendar. No analytics service or GitHub credentials are needed.
