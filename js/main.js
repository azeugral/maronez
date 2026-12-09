/* MARONEZ  -  scripts compartilhados (sem dependências) */
(() => {
  "use strict";

  /* ---------- Config: tudo que o cliente pode trocar fica aqui ---------- */
  const CONFIG = {
    // Número com DDI: abre o WhatsApp com a mensagem pronta.
    whatsappNumber: "555191248594",
    whatsappMessageLink: "https://wa.me/message/BCC4OXL3C5G3M1",
    instagram: "https://www.instagram.com/maronezzzz/",
    tiktok: "https://www.tiktok.com/@maronezzz",
    youtube: "https://www.youtube.com/@maronezzzz",
    playlist: "63ik4dkmrl8umtK1OLSJS7",
    // Upload da foto de referência do orçamento (preset unsigned do Cloudinary).
    // Vazio = a foto volta a ser copiada para a pessoa colar no chat.
    cloudinaryCloud: "waj86oks",
    cloudinaryPreset: "orcamento-maronez",
    // Vídeo do Kick Buttowski na TV (confirmado: 1h de episódios dublados).
    kickVideoId: "-5EEwggolgM",
  };
  window.MARONEZ = CONFIG;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Faixa que corre: o HTML tem as palavras uma vez (editáveis no painel); aqui duplica para o loop ---------- */
  document.querySelectorAll(".marquee__track").forEach((tr) => {
    [...tr.children].forEach((c) => tr.append(c.cloneNode(true)));
  });

  /* ---------- Links de WhatsApp: todos os [data-wa] apontam pro mesmo lugar ---------- */
  const waHref = (text) => {
    if (CONFIG.whatsappNumber) {
      const q = text ? `?text=${encodeURIComponent(text)}` : "";
      return `https://wa.me/${CONFIG.whatsappNumber}${q}`;
    }
    return CONFIG.whatsappMessageLink;
  };
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waHref(a.dataset.wa || "");
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- Logo: se a imagem não existir, cai no monograma ---------- */
  document.querySelectorAll("img[data-logo]").forEach((img) => {
    const swap = () => {
      const fb = document.createElement("span");
      const inBadge = img.closest(".emblem");
      fb.className = inBadge ? "hero__badge--text" : img.className + " brand__mark--fallback";
      fb.innerHTML = inBadge ? "Seja<br>Nask" : "M";
      fb.setAttribute("aria-hidden", "true");
      (inBadge ? img.closest("picture") : img).replaceWith(fb);
    };
    // O erro pode ter disparado antes do script (defer) rodar.
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener("error", swap, { once: true });
  });

  /* ---------- Hero: emblema inclina seguindo o ponteiro ---------- */
  const tilt = document.querySelector("[data-tilt]");
  if (tilt && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const hero = tilt.closest(".hero");
    hero.addEventListener("pointermove", (e) => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      tilt.style.setProperty("--tx", (x * 18).toFixed(2) + "deg");
      tilt.style.setProperty("--ty", (-y * 18).toFixed(2) + "deg");
    });
    hero.addEventListener("pointerleave", () => {
      tilt.style.setProperty("--tx", "0deg");
      tilt.style.setProperty("--ty", "0deg");
    });
  }

  /* ---------- Nav: página atual ---------- */
  const here = location.pathname.split("/").pop() || "/";
  document.querySelectorAll(".nav__link, .menu__link").forEach((a) => {
    const target = a.getAttribute("href").split("/").pop();
    if (target === here) a.setAttribute("aria-current", "page");
  });

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector(".nav-toggle__label").textContent = open ? "Fechar" : "Menu";
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) toggle.click();
    });
    // clique fora do painel fecha
    document.querySelector(".menu")?.addEventListener("click", (e) => {
      if (e.target.classList.contains("menu")) toggle.click();
    });
  }

  /* ---------- Reveal on scroll (IntersectionObserver, nunca scroll listener) ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && !reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Portfólio: filtros ---------- */
  const filters = document.querySelectorAll(".filter");
  const items = document.querySelectorAll(".grid-port .work");
  const loadMore = document.querySelector("[data-load-more]");
  const LIMIT = 18;
  let expanded = false;
  const applyFilter = (cat) => {
    let shown = 0;
    items.forEach((it) => {
      const match = cat === "all" || (it.dataset.cat || "").split(" ").includes(cat);
      const capped = !expanded && cat === "all" && shown >= LIMIT;
      it.classList.toggle("is-hidden", !match || capped);
      if (match) shown++;
    });
    if (loadMore) loadMore.parentElement.hidden = expanded || cat !== "all" || items.length <= LIMIT;
  };
  if (filters.length && items.length) {
    applyFilter("all");
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        applyFilter(btn.dataset.filter);
      });
    });
    if (loadMore) loadMore.addEventListener("click", () => { expanded = true; applyFilter("all"); });
  }

  /* ---------- Portfólio: lightbox ---------- */
  const lb = document.querySelector(".lightbox");
  if (lb) {
    const img = lb.querySelector(".lightbox__img img");
    const title = lb.querySelector("[data-lb-title]");
    const style = lb.querySelector("[data-lb-style]");
    const region = lb.querySelector("[data-lb-region]");
    const state = lb.querySelector("[data-lb-state]");
    const quote = lb.querySelector("[data-lb-quote]");
    document.querySelectorAll(".grid-port .work").forEach((w) => {
      w.addEventListener("click", (e) => {
        e.preventDefault();
        const src = w.querySelector("img");
        img.src = src.dataset.full || src.src;
        img.alt = src.alt;
        // nome e região vêm dos campos do painel (span.sr-only); estilo e estado saem da categoria
        const campo = (n) => (w.querySelector(`[data-ed="${n}"]`) || {}).textContent || "";
        const cats = (w.dataset.cat || "").split(" ");
        const nome = campo("Nome").trim() || w.dataset.title || "";
        const estilo = w.dataset.style || [cats.includes("ignorant") && "Ignorant", cats.includes("freehand") && "Freehand"].filter(Boolean).join(" + ");
        title.textContent = nome;
        style.textContent = estilo;
        style.previousElementSibling.hidden = style.hidden = !estilo;
        region.textContent = campo("Região").trim() || w.dataset.region || "";
        state.textContent = w.dataset.state || (cats.includes("curada") ? "Curada" : "Fresca");
        quote.href = `/orcamento?ref=${encodeURIComponent(nome)}`;
        lb.showModal();
      });
    });
    lb.querySelector(".lightbox__close").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  /* ---------- FAQ: abre e fecha com animação de altura (WAAPI) ---------- */
  document.querySelectorAll(".faq details").forEach((d) => {
    const summary = d.querySelector("summary");
    const body = d.querySelector(".faq__a");
    if (!summary || !body) return;
    let running = null;

    const toggle = () => {
      if (reduceMotion) { d.open = !d.open; return; }
      if (running) running.cancel();
      const from = d.offsetHeight;
      d.style.overflow = "hidden";

      if (d.open) {
        // fechar: encolhe até a altura do summary, depois fecha de verdade
        const to = summary.offsetHeight;
        body.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-6px)" }], { duration: 220, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
        running = d.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 380, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
        running.onfinish = () => { d.open = false; d.style.height = ""; d.style.overflow = ""; running = null; body.getAnimations().forEach((a) => a.cancel()); };
      } else {
        // abrir: abre, mede, e anima da altura fechada até a aberta
        d.open = true;
        const to = d.offsetHeight;
        running = d.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 480, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
        body.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 80, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" });
        running.onfinish = () => { d.style.height = ""; d.style.overflow = ""; running = null; };
      }
    };

    summary.addEventListener("click", (e) => { e.preventDefault(); toggle(); });
  });

  /* ---------- Loja: variante de cor troca foto e link de compra ---------- */
  document.querySelectorAll("[data-variants]").forEach((card) => {
    const img = card.querySelector("[data-variant-img]");
    const links = card.querySelectorAll("[data-variant-link]");
    card.querySelectorAll('input[type="radio"]').forEach((r) => {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        img.src = r.dataset.img;
        img.srcset = r.dataset.srcset || "";
        img.alt = r.dataset.alt || img.alt;
        links.forEach((a) => { a.href = r.dataset.href; });
      });
    });
  });

  /* ---------- Loja: mini-checkout que fecha no WhatsApp ---------- */
  const co = document.querySelector(".checkout");
  if (co) {
    const form = co.querySelector("#form-checkout");
    const money = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0 });
    let item = { name: "", price: 0, qty: 1 };
    const render = () => {
      co.querySelector("[data-co-qty]").textContent = item.qty;
      co.querySelector("[data-co-total]").textContent = item.price ? money(item.price * item.qty) : "a confirmar";
      co.querySelector("[data-co-unit]").textContent = item.price ? money(item.price) + " cada" : "valor confirmado no WhatsApp";
    };
    document.querySelectorAll("[data-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nomeCard = btn.closest(".product")?.querySelector(".product__name")?.textContent.trim();
        item = { name: nomeCard || btn.dataset.name, price: Number(btn.dataset.price) || 0, qty: 1 };
        co.querySelector("[data-co-name]").textContent = item.name;
        const img = co.querySelector("[data-co-img]"); img.src = btn.dataset.img; img.alt = item.name;
        const [artLabel, artHint] = (btn.dataset.art || "Arte|O que tu quer na arte?").split("|");
        co.querySelector("[data-co-art-label]").textContent = artLabel;
        co.querySelector("[data-co-art]").placeholder = artHint;
        form.reset(); form.querySelectorAll(".is-invalid").forEach((f) => f.classList.remove("is-invalid"));
        render(); co.showModal();
      });
    });
    co.querySelectorAll("[data-qty]").forEach((b) => b.addEventListener("click", () => {
      item.qty = Math.min(20, Math.max(1, item.qty + Number(b.dataset.qty))); render();
    }));
    co.querySelector("[data-checkout-close]").addEventListener("click", () => co.close());
    co.addEventListener("click", (e) => { if (e.target === co) co.close(); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll("[required]").forEach((f) => {
        const bad = !f.value.trim(); f.closest(".field").classList.toggle("is-invalid", bad); if (bad) ok = false;
      });
      if (!ok) { form.querySelector(".is-invalid input")?.focus(); return; }
      const v = (id) => (form.querySelector("#" + id)?.value || "").trim();
      const msg = [
        "Fala Maronez! Quero encomendar:",
        `${item.qty}x ${item.name}` + (item.price ? ` (${money(item.price)} cada, total ${money(item.price * item.qty)})` : ""),
        `Nome: ${v("co-nome")}`,
        `Cidade: ${v("co-cidade")}`,
        `Arte: ${v("co-arte")}`,
        item.price ? "Me passa o valor do frete e a forma de pagamento?" : "Me passa o valor, o frete e a forma de pagamento?",
      ].filter(Boolean).join("\n");
      window.open(waHref(msg), "_blank", "noopener");
      co.close();
    });
  }

  /* ---------- Embeds sob demanda (YouTube / Spotify só carregam no clique) ---------- */
  document.querySelectorAll("[data-embed]").forEach((box) => {
    const trigger = box.querySelector("[data-embed-load]");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const kind = box.dataset.embed;
      const iframe = document.createElement("iframe");
      iframe.setAttribute("allowfullscreen", "");
      iframe.setAttribute("loading", "lazy");
      if (kind === "youtube") {
        const id = box.dataset.id || CONFIG.kickVideoId;
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.title = box.dataset.title || "Vídeo";
      } else if (kind === "spotify") {
        iframe.src = `https://open.spotify.com/embed/playlist/${CONFIG.playlist}?theme=0`;
        iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
        iframe.title = "Playlist MARONASKS";
      }
      box.querySelectorAll("[data-embed-facade]").forEach((f) => f.remove());
      box.appendChild(iframe);
    });
  });

  /* ---------- Sobe a foto de referência e devolve o link ---------- */
  const enviaImagem = async (file) => {
    if (!CONFIG.cloudinaryCloud || !CONFIG.cloudinaryPreset) return "";
    try {
      // reduz antes de subir: foto de celular chega com 4 MB ou mais
      const bitmap = await createImageBitmap(file);
      const max = 1600;
      const escala = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bitmap.width * escala);
      cv.height = Math.round(bitmap.height * escala);
      cv.getContext("2d").drawImage(bitmap, 0, 0, cv.width, cv.height);
      const blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.85));
      const carimbo = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
      const dados = new FormData();
      dados.append("file", blob, `orcamento-${carimbo}.jpg`);
      dados.append("upload_preset", CONFIG.cloudinaryPreset);
      const resp = await fetch(`https://api.cloudinary.com/v1_1/${CONFIG.cloudinaryCloud}/image/upload`, { method: "POST", body: dados });
      if (!resp.ok) return "";
      const json = await resp.json();
      return json.secure_url || "";
    } catch (e) { return ""; }
  };

  /* ---------- Copia a imagem escolhida para a área de transferência ---------- */
  const copiaImagem = async (file) => {
    try {
      if (!navigator.clipboard || !window.ClipboardItem) return false;
      const bitmap = await createImageBitmap(file);
      const max = 1600;
      const escala = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bitmap.width * escala);
      cv.height = Math.round(bitmap.height * escala);
      cv.getContext("2d").drawImage(bitmap, 0, 0, cv.width, cv.height);
      const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
      if (!blob) return false;
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return true;
    } catch (e) { return false; }
  };

  /* ---------- Orçamento: monta a mensagem e abre o WhatsApp ---------- */
  const form = document.querySelector("#form-orcamento");
  if (form) {
    // Imagem de referência: preview e remoção
    const up = form.querySelector("[data-upload]");
    const upInput = up?.querySelector(".upload__input");
    const upPrev = up?.querySelector(".upload__preview");
    let refFile = null;
    if (upInput) {
      const zone = up.querySelector(".upload__zone");
      const setFile = (file) => {
        if (!file || !file.type.startsWith("image/")) return;
        if (file.size > 20 * 1024 * 1024) { alert("Essa imagem é muito grande. Manda uma até 20 MB."); return; }
        refFile = file;
        upPrev.querySelector("img").src = URL.createObjectURL(file);
        upPrev.querySelector(".upload__name").textContent = file.name;
        upPrev.hidden = false;
        zone.hidden = true;
      };
      upInput.addEventListener("change", () => setFile(upInput.files[0]));
      upPrev.querySelector(".upload__remove").addEventListener("click", () => {
        refFile = null; upInput.value = ""; upPrev.hidden = true; zone.hidden = false;
      });
      // arrastar e soltar no desktop
      ["dragenter", "dragover"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); up.classList.add("is-drag"); }));
      ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); up.classList.remove("is-drag"); }));
      zone.addEventListener("drop", (e) => setFile(e.dataTransfer.files[0]));
    }
    const qs = new URLSearchParams(location.search), ref = qs.get("ref"), disp = qs.get("disponivel");
    if (ref) {
      const refField = form.querySelector("#ref");
      if (refField) refField.value = `Referência do portfólio: ${ref}`;
    }
    // veio de "Pedir esse desenho" nos disponíveis: o desenho já entra no pedido
    if (disp) {
      const refField = form.querySelector("#ref"), ideia = form.querySelector("#ideia");
      if (refField) refField.value = `Disponível ${disp}`;
      if (ideia && !ideia.value) ideia.value = `Quero o disponível ${disp}.`;
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll("[required]").forEach((f) => {
        const wrap = f.closest(".field");
        const bad = !f.value.trim();
        wrap.classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) { form.querySelector(".is-invalid input, .is-invalid textarea")?.focus(); return; }

      const v = (id) => (form.querySelector(`#${id}`)?.value || "").trim();
      const cidade = form.querySelector('input[name="cidade"]:checked')?.value || "";
      const tamanho = form.querySelector('input[name="tamanho"]:checked')?.value || "";
      const msg = [
        "Fala Maronez! Quero fazer uma tattoo.",
        `Ideia: ${v("ideia")}`,
        `Região: ${v("regiao")}`,
        tamanho && `Tamanho: ${tamanho}`,
        cidade && `Onde: ${cidade}`,
        v("ref") && v("ref"),
        `Nome: ${v("nome")}`,
      ].filter(Boolean).join("\n");

      const hint = form.querySelector("[data-hint]");
      const botao = form.querySelector('button[type="submit"]');
      const abre = (texto) => window.open(waHref(texto), "_blank", "noopener");

      // Sem foto: abre a conversa direta com o texto montado.
      if (!refFile) { abre(msg); return; }

      // Com foto: sobe a imagem e manda o link dentro da própria mensagem.
      const rotulo = botao ? botao.innerHTML : "";
      if (botao) { botao.disabled = true; botao.textContent = "Enviando foto..."; }
      enviaImagem(refFile).then((link) => {
        if (botao) { botao.disabled = false; botao.innerHTML = rotulo; }
        if (link) {
          abre(msg + `
Foto de referência: ${link}`);
          if (hint) { hint.textContent = "Pronto. A foto foi junto com a mensagem."; hint.hidden = false; }
          return;
        }
        // Sem upload configurado ou falha de rede: conversa direta e foto copiada.
        abre(msg);
        if (hint) {
          hint.textContent = "Conversa aberta. Agora anexa a foto no clipe do WhatsApp.";
          hint.hidden = false;
          copiaImagem(refFile).then((ok) => {
            if (ok) hint.textContent = "Conversa aberta. A foto está copiada: cola no chat, ou anexa pelo clipe.";
          });
        }
      });
    });
  }
})();
