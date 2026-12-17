# Mohammad Kashif Hussain

Static portfolio for [kashifhussaintech.github.io](https://kashifhussaintech.github.io/). Open `index.html` or serve this directory with `python -m http.server 8000`. GitHub Pages can serve the root of `main` after review and merge. No build or package install is needed.

## Contact and portrait

- The empty `EMAIL` constant in `portfolio.js` selects LinkedIn. The copy button includes the topic and message. A configured address enables mailto and is public in the JavaScript source.
- The embedded transparent 280 × 580 PNG and signature crop come from the owner's photo. The cutout was made offline with a seeded OpenCV GrabCut mask, component filtering and edge cleanup. The browser samples it every three pixels. The original JPEG is not published.
- The canvas handles touch and pointer interaction, caps the pixel ratio at two, and pauses when settled or offscreen. Reduced motion skips the intro, smooth scrolling, reveals and interactive effects.

## Motion

`motion.js` progressively enhances native navigation. It uses integrity-checked CDN releases of [Lenis](https://github.com/darkroomengineering/lenis) and [GSAP](https://github.com/greensock/GSAP). The entrance and buttons are vanilla interpretations of [React Bits](https://github.com/DavidHDev/react-bits) BlurText and Magnet. [Vanta NET](https://github.com/tengbao/vanta) and Three.js load at Contact on eligible desktops. The effects can fail independently of the content, contact dialog and particle canvas.

Check keyboard navigation, focus return after Escape, card scrolling, local time, and reduced motion before merging. Test at 360px as well as desktop width.
