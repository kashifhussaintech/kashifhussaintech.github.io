const EMAIL = document.querySelector("#contact-email").textContent.trim();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function startLoader() {
  const loader = document.querySelector("#loader");
  const counter = document.querySelector("#pct");
  if (reducedMotion.matches || location.hash) return Promise.resolve();
  loader.hidden = false;
  return new Promise((resolve) => {
    const start = performance.now();
    function progress(now) {
      const percent = Math.min(100, Math.floor(Math.max(0, now - start) / 7));
      counter.textContent = percent + "%";
      if (percent < 100 && !reducedMotion.matches) {
        requestAnimationFrame(progress);
      } else {
        loader.classList.add("done");
        setTimeout(() => loader.remove(), 400);
        resolve();
      }
    }
    requestAnimationFrame(progress);
  });
}

function setupNavigation() {
  const header = document.querySelector("header");
  const toggle = header.querySelector("button");
  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    header.classList.toggle("open", open);
  }
  toggle.onclick = () => setOpen(!header.classList.contains("open"));
  document.addEventListener("click", (event) => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  header.addEventListener("focusout", (event) => {
    if (!header.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  const clock = document.querySelector("#clock");
  const local = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
  function tick() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = "Local time " + local.format(now);
    setTimeout(tick, 60000 - (now.getTime() % 60000));
  }
  tick();
}

function setupWork() {
  const row = document.querySelector(".doors");
  const [prev, next] = document.querySelectorAll(".controls button");
  function scroll(direction) {
    const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
    row.scrollBy({
      left: step * direction,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  }
  function update() {
    prev.disabled = row.scrollLeft < 2;
    next.disabled = row.scrollWidth - row.clientWidth - row.scrollLeft < 2;
  }
  prev.onclick = () => scroll(-1);
  next.onclick = () => scroll(1);
  row.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(row);
  update();
}

function setupContact() {
  const modal = document.querySelector("#modal");
  const send = document.querySelector("#send");
  for (const link of document.querySelectorAll("[data-email]")) {
    link.hidden = !EMAIL;
    if (EMAIL) {
      link.textContent = EMAIL;
      link.href = "mailto:" + EMAIL;
    }
  }
  const message = document.querySelector("#msg");
  const chips = [...modal.querySelectorAll(".opts button")];
  document.querySelectorAll("[data-open]").forEach((button) => {
    button.onclick = () => modal.showModal();
  });
  document.querySelector("#close").onclick = () => modal.close();
  modal.onclick = (event) => {
    if (event.target === modal) modal.close();
  };
  function prepareLink() {
    const topic = chips.find(
      (chip) => chip.getAttribute("aria-pressed") === "true",
    );
    const subject = topic?.textContent.trim() || "Hello Kashif";
    if (EMAIL) {
      send.href =
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(message.value);
    } else {
      send.href = document.querySelector("#linkedin").href;
      send.textContent = "Open LinkedIn ↗";
      send.target = "_blank";
      document.querySelector("#fallback").hidden = false;
    }
  }
  chips.forEach((chip) => {
    chip.onclick = () => {
      chips.forEach((item) =>
        item.setAttribute("aria-pressed", String(chip === item)),
      );
      prepareLink();
    };
  });
  const feedback = modal.querySelector('[role="status"]');
  document.querySelector("#copy").onclick = async () => {
    const topic = chips.find(
      (chip) => chip.getAttribute("aria-pressed") === "true",
    );
    const text = [topic?.textContent.trim(), message.value.trim()]
      .filter(Boolean)
      .join("\n\n");
    if (!text) {
      feedback.textContent = "Choose a topic or write a message.";
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = "Copied";
    } catch {
      message.select();
      feedback.textContent = "Select and copy your text manually.";
    }
  };
  modal.addEventListener("input", () => {
    feedback.textContent = "";
  });
  message.oninput = prepareLink;
  prepareLink();
}

function setupReveals() {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("pending");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px 48px" },
  );
  document.querySelectorAll(".rv").forEach((element) => {
    element.classList.add("pending");
    observer.observe(element);
  });
}

async function setupPortrait(ready) {
  const canvas = document.querySelector("#pc");
  const photo = document.querySelector("#portrait");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  await photo.decode();
  const w = photo.naturalWidth,
    h = photo.naturalHeight;
  const sample = document.createElement("canvas");
  sample.width = w;
  sample.height = h;
  const source = sample.getContext("2d");
  source.drawImage(photo, 0, 0);
  const pixels = source.getImageData(0, 0, w, h).data;
  // Read and write in the same native byte order. A single bitmap upload
  // avoids thousands of canvas style changes and draw calls per frame.
  const colors = new Uint32Array(pixels.buffer);
  const opaque = new Uint32Array(new Uint8Array([0, 0, 0, 255]).buffer)[0];
  const shade = new Uint32Array(new Uint8Array([21, 19, 18, 220]).buffer)[0];
  const particles = [];
  // Keep physics in source pixels. Extra space lets particles leave the silhouette.
  const pad = 54;
  const width = w + pad * 2,
    height = h + pad * 2;
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const i = (y * w + x) * 4;
      if (pixels[i + 3] < 110) continue;
      const hx = x + pad,
        hy = y + pad;
      particles.push({
        hx,
        hy,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        color: colors[i / 4] | opaque,
      });
    }
  }
  let pointer = null,
    visible = false,
    frame = 0,
    last = 0;
  let bitmap, buffer, scaleX, scaleY;
  function render(still) {
    buffer.fill(0);
    const stride = bitmap.width;
    for (const p of particles) {
      if (still) {
        p.x = p.hx;
        p.y = p.hy;
        p.vx = p.vy = 0;
      }
      const r =
        p.hy > pad + h * 0.81
          ? Math.max(0.35, 1.5 - (p.hy - pad - h * 0.81) * 0.012)
          : 1.5;
      const x0 = Math.max(0, Math.round((p.x - r) * scaleX));
      const x1 = Math.min(stride, Math.round((p.x + r) * scaleX));
      const y0 = Math.max(0, Math.round((p.y - r) * scaleY));
      const y1 = Math.min(bitmap.height, Math.round((p.y + r) * scaleY));
      // Clip square corners on dense screens for a halftone effect.
      const inset = x1 - x0 >= 3 && y1 - y0 >= 3 ? 1 : 0;
      for (let y = y0; y < y1; y++) {
        const trim = y === y0 || y === y1 - 1 ? inset : 0;
        const end = y * stride + x1 - trim;
        if (trim) {
          buffer[y * stride + x0] = shade;
          buffer[end] = shade;
        }
        for (let i = y * stride + x0 + trim; i < end; i++) buffer[i] = p.color;
      }
    }
    ctx.putImageData(bitmap, 0, 0);
  }
  function step() {
    let moving = false;
    for (const p of particles) {
      if (pointer) {
        const dx = p.x - pointer.x,
          dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 2304) {
          const force = ((1 - d2 / 2304) * 5) / (Math.sqrt(d2) || 1);
          p.vx += dx * force;
          p.vy += dy * force;
        }
      }
      p.vx = (p.vx + (p.hx - p.x) * 0.035) * 0.86;
      p.vy = (p.vy + (p.hy - p.y) * 0.035) * 0.86;
      p.x += p.vx;
      p.y += p.vy;
      if (
        Math.abs(p.vx) +
          Math.abs(p.vy) +
          (pointer ? 0 : Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y)) >
        0.08
      )
        moving = true;
    }
    return moving;
  }
  function schedule() {
    if (visible && !document.hidden && !frame && !reducedMotion.matches)
      frame = requestAnimationFrame(animate);
  }
  function animate(now) {
    frame = 0;
    if (!visible || document.hidden || reducedMotion.matches) return;
    // Fixed 60Hz physics, even on high refresh displays. Bound catch-up work.
    const interval = 1000 / 60;
    if (!last || now - last > 64) last = now - interval;
    if (now - last < interval - 0.01) return schedule();
    let moving = false;
    while (now - last >= interval - 0.01) {
      moving = step();
      last += interval;
    }
    render(!moving && !pointer);
    if (moving) {
      schedule();
    } else {
      last = 0;
    }
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    scaleX = canvas.width / width;
    scaleY = canvas.height / height;
    bitmap = ctx.createImageData(canvas.width, canvas.height);
    buffer = new Uint32Array(bitmap.data.buffer);
    render(reducedMotion.matches);
  }
  function aim(event) {
    if (reducedMotion.matches || !event.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    pointer = {
      x: ((event.clientX - rect.left) * width) / rect.width,
      y: ((event.clientY - rect.top) * height) / rect.height,
    };
    schedule();
  }
  function release() {
    pointer = null;
    schedule();
  }
  await ready;
  canvas.hidden = false;
  resize();
  photo.hidden = true;
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener("resize", resize);
  canvas.addEventListener("pointermove", aim);
  canvas.addEventListener("pointerdown", aim);
  for (const event of ["pointerup", "pointerleave", "pointercancel"]) {
    canvas.addEventListener(event, release);
  }
  reducedMotion.addEventListener("change", () => {
    pointer = null;
    render(true);
  });
  document.addEventListener("visibilitychange", release);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    release();
  }).observe(canvas);
}

const ready = startLoader();
setupNavigation();
setupWork();
setupContact();
setupReveals();
setupPortrait(ready);
