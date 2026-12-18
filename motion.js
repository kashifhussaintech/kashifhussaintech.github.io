// Optional enhancements. The page and portrait work without the CDN.
(() => {
  const desktop = matchMedia("(min-width: 901px) and (pointer: fine)");
  const net = document.querySelector("#network");
  const dialogs = document.querySelectorAll("dialog");
  const libraries = new Map();
  function load(path, integrity) {
    if (!libraries.has(path)) {
      libraries.set(
        path,
        new Promise((resolve) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/" + path;
          script.crossOrigin = "anonymous";
          script.integrity = "sha384-" + integrity;
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.head.append(script);
        }),
      );
    }
    return libraries.get(path);
  }

  // React Bits' BlurText and Magnet translated to DOM elements and GSAP.
  let intro,
    played = false;
  async function entrance() {
    if (played || reducedMotion.matches || location.hash) return;
    played = true;
    const loaded = await load(
      "gsap@3.15.1/dist/gsap.min.js",
      "3vCAhD+a3BOliP3QqjQINn6ZWiZxoqu0WFxX5ZQZgqekDZuSb1mJBrrLMmu94H8f",
    );
    if (!loaded || !document.querySelector("#loader:not(.done)")) return;
    await ready;
    if (reducedMotion.matches || window.scrollY > 0) return;
    intro = gsap
      .timeline({
        defaults: { duration: 0.68, ease: "power3.out", clearProps: "all" },
      })
      .from(".intro > *", {
        y: 20,
        opacity: 0,
        filter: "blur(6px)",
        stagger: 0.075,
      })
      .from(".orbit", { rotate: -12, opacity: 0 }, 0)
      .from("h1 em svg", { scaleX: 0, transformOrigin: "left" }, 0.44);
  }
  for (const button of document.querySelectorAll("[data-open]")) {
    button.addEventListener("pointermove", (e) => {
      if (reducedMotion.matches || !desktop.matches) return;
      const rect = button.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.12;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
      button.style.transform = "translate(" + x + "px," + y + "px)";
    });
    button.addEventListener("pointerleave", () =>
      button.style.removeProperty("transform"),
    );
  }

  let scroll;
  function enhanced() {
    return (
      desktop.matches &&
      !reducedMotion.matches &&
      !navigator.connection?.saveData
    );
  }
  async function scrolling() {
    if (!enhanced()) {
      scroll?.destroy();
      scroll = null;
      return;
    }
    if (
      (await load(
        "lenis@1.3.31/dist/lenis.min.js",
        "Gfv1kMCtbNe3yzRcJh/dznZv3jIZVOzOBkjIX1ZBUfwaeHv4sKshMgw4Ag774CNv",
      )) &&
      enhanced() &&
      !scroll
    ) {
      scroll = new Lenis({
        autoRaf: true,
        lerp: 0.14,
        prevent: (node) => node.tagName === "DIALOG" || node.id === "projects",
      });
    }
  }
  const syncScroll = new MutationObserver(() => {
    if (document.querySelector("dialog[open]")) scroll?.stop();
    else scroll?.start();
  });
  for (const dialog of dialogs)
    syncScroll.observe(dialog, { attributes: true, attributeFilter: ["open"] });

  let inView = false,
    effect;
  function showNetwork() {
    return inView && enhanced() && !document.hidden;
  }
  async function network() {
    if (!showNetwork()) {
      effect?.destroy();
      effect = null;
      return;
    }
    if (effect) return;
    if (
      !(await load(
        "three@0.134.0/build/three.min.js",
        "9EQoUIJYrv09/oYhSxnw1VpLcfPw3BM9dE7+D/3wGUPeLLa7F9Z6OAoD+i/M6FK9",
      )) ||
      !showNetwork()
    )
      return;
    if (
      !(await load(
        "vanta@0.5.24/dist/vanta.net.min.js",
        "L0sjdcIWJ156WmvbxIBHx79j1WrCqANCyw456nl/aPWSYiHNywEU2VIAcbSJeIiX",
      )) ||
      !showNetwork() ||
      effect
    )
      return;
    if (!document.createElement("canvas").getContext("webgl")) return;
    effect = VANTA.NET({
      el: net,
      backgroundColor: 0x1a1818,
      color: 0xff7a45,
      points: 8,
      spacing: 18,
      maxDistance: 24,
      scale: 1.6,
      touchControls: false,
      gyroControls: false,
    });
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    network();
  }).observe(net);
  document.addEventListener("visibilitychange", network);
  function update() {
    if (reducedMotion.matches) {
      intro?.progress(1);
      document
        .querySelectorAll("[data-open]")
        .forEach((button) => button.style.removeProperty("transform"));
    }
    scrolling();
    network();
  }
  desktop.addEventListener("change", update);
  reducedMotion.addEventListener("change", update);
  scrolling();
  entrance();
})();
