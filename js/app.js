const config = window.SALON_CONFIG || {};
const whatsappUrl = `https://wa.me/${(config.whatsapp || "").replace(/\D/g, "")}`;
document.querySelectorAll("[data-whatsapp]").forEach(link => {
  link.href = config.whatsapp ? whatsappUrl : "#contato";
  if (config.whatsapp) link.target = "_blank";
  else link.addEventListener("click", event => {
    event.preventDefault();
    alert("Adicione o número do WhatsApp em js/config.js para ativar este botão.");
  });
});
document.querySelectorAll("[data-instagram]").forEach(link => {
  link.href = config.instagram || "#contato";
  if (config.instagram && !config.instagram.includes("seuinstagram")) link.target = "_blank";
  else link.addEventListener("click", event => {
    event.preventDefault();
    alert("Adicione o link do Instagram em js/config.js.");
  });
});
document.getElementById("year").textContent = new Date().getFullYear();
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(opened));
  menuButton.textContent = opened ? "×" : "☰";
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
}));

// Portfólio rotativo do destaque principal.
(() => {
  const visual = document.querySelector(".hero-visual");
  const photo = document.querySelector(".hero-image");
  const progress = document.querySelector(".hero-carousel-progress span");
  const count = document.querySelector(".hero-slide-count");
  const dots = document.querySelector(".hero-carousel-dots");
  const toggle = document.querySelector(".hero-carousel-toggle");
  if (!visual || !photo || !progress || !dots || !toggle) return;
  const slides = [
    ["trabalho-01.png", "Cabelo castanho com ondas e pontas iluminadas"],
    ["trabalho-02.png", "Mechas castanhas com ondas"],
    ["portfolio-loiro-ondas.jpg", "Loiro iluminado com ondas"],
    ["portfolio-mechas-close.jpg", "Detalhe de mechas"],
    ["portfolio-castanho-brilho.jpg", "Castanho com brilho"],
    ["portfolio-liso-brilho.jpg", "Cabelo liso com brilho"],
    ["portfolio-tratamento.jpg", "Resultado de tratamento capilar"]
  ];
  const duration = 5000;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0, started = performance.now(), paused = reduceMotion.matches, frame;
  const buttons = slides.map((slide, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `Mostrar foto ${i + 1}`);
    button.addEventListener("click", () => { show(i); });
    dots.append(button);
    return button;
  });
  function show(i) {
    index = (i + slides.length) % slides.length;
    photo.style.backgroundImage = `linear-gradient(0deg, rgba(24, 20, 13, .08), transparent 35%), url("images/${slides[index][0]}")`;
    photo.setAttribute("aria-label", slides[index][1] + " realizado no Studio Valdilene Feijó");
    count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    buttons.forEach((button, i) => button.setAttribute("aria-current", String(i === index)));
    started = performance.now();
    progress.style.width = "0%";
  }
  function tick(now) {
    if (!paused) {
      const elapsed = now - started;
      progress.style.width = `${Math.min(100, elapsed / duration * 100)}%`;
      if (elapsed >= duration) show(index + 1);
    }
    frame = requestAnimationFrame(tick);
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    if (!paused) started = performance.now() - (parseFloat(progress.style.width) || 0) / 100 * duration;
    toggle.textContent = paused ? "▶" : "Ⅱ";
    toggle.setAttribute("aria-label", paused ? "Retomar apresentação" : "Pausar apresentação");
  });
  visual.addEventListener("mouseenter", () => { paused = true; });
  visual.addEventListener("mouseleave", () => { if (toggle.textContent !== "▶") { paused = false; started = performance.now() - (parseFloat(progress.style.width) || 0) / 100 * duration; } });
  visual.addEventListener("focusin", () => { paused = true; });
  visual.addEventListener("focusout", () => { if (toggle.textContent !== "▶") { paused = false; started = performance.now() - (parseFloat(progress.style.width) || 0) / 100 * duration; } });
  toggle.textContent = paused ? "▶" : "Ⅱ";
  toggle.setAttribute("aria-label", paused ? "Retomar apresentação" : "Pausar apresentação");
  show(0);
  frame = requestAnimationFrame(tick);
  window.addEventListener("pagehide", () => cancelAnimationFrame(frame), { once: true });
})();

// Filtros de categoria e visualizacao ampliada do portfolio.
(() => {
  const grid=document.getElementById("portfolio-grid");
  const modal=document.querySelector(".portfolio-lightbox");
  if(!grid||!modal)return;
  const cards=Array.from(grid.querySelectorAll(".gallery-item"));
  const filters=Array.from(document.querySelectorAll(".gallery-filter"));
  const image=modal.querySelector(".lightbox-image");
  const caption=modal.querySelector(".lightbox-caption");
  const counter=modal.querySelector(".lightbox-counter");
  const close=modal.querySelector(".lightbox-close");
  const prev=modal.querySelector(".lightbox-prev");
  const next=modal.querySelector(".lightbox-next");
  let visible=cards.slice(),index=0,lastTrigger=null;

  function filter(category){
    visible=cards.filter(card=>category==="todos"||card.dataset.category===category);
    cards.forEach(card=>card.hidden=!visible.includes(card));
    filters.forEach(button=>{
      const active=button.dataset.filter===category;
      button.classList.toggle("is-active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    const empty=document.querySelector(".gallery-empty");
    if(empty)empty.hidden=visible.length!==0;
  }
  function show(i){
    if(!visible.length)return;
    index=(i+visible.length)%visible.length;
    const card=visible[index],thumb=card.querySelector("img");
    image.src=thumb.currentSrc||thumb.src;
    image.alt=thumb.alt;
    caption.textContent=card.dataset.title||thumb.alt;
    counter.textContent=`${String(index+1).padStart(2,"0")} / ${String(visible.length).padStart(2,"0")}`;
  }
  function open(card){
    lastTrigger=card;
    const i=visible.indexOf(card);
    show(i<0?0:i);
    if(!modal.open)modal.showModal();
    close.focus();
  }
  filters.forEach(button=>button.addEventListener("click",()=>filter(button.dataset.filter)));
  cards.forEach(card=>{
    card.addEventListener("click",()=>open(card));
    card.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){event.preventDefault();open(card);}
    });
  });
  prev.addEventListener("click",()=>show(index-1));
  next.addEventListener("click",()=>show(index+1));
  close.addEventListener("click",()=>modal.close());
  modal.addEventListener("click",event=>{if(event.target===modal)modal.close();});
  modal.addEventListener("close",()=>{
    if(lastTrigger&&document.contains(lastTrigger)&&!lastTrigger.hidden)lastTrigger.focus();
  });
  modal.addEventListener("keydown",event=>{
    if(event.key==="ArrowLeft"){event.preventDefault();show(index-1);}
    if(event.key==="ArrowRight"){event.preventDefault();show(index+1);}
  });
  filter("todos");
})();


// Entrada suave das seções conforme aparecem na tela.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  const targets = document.querySelectorAll(".intro, .services, .certificates, .quote-band, .contact");
  targets.forEach((el) => el.classList.add("scroll-reveal"));
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  targets.forEach((el) => observer.observe(el));
})();

// Os serviços ficam em cartões no desktop e em itens expansíveis no celular.
(() => {
  const mobileServices = window.matchMedia("(max-width: 600px)");
  const serviceCards = document.querySelectorAll(".service-card");
  if (!serviceCards.length) return;

  function syncServiceCards() {
    serviceCards.forEach(card => { card.open = !mobileServices.matches; });
  }

  serviceCards.forEach(card => {
    card.querySelector("summary").addEventListener("click", event => {
      if (!mobileServices.matches) event.preventDefault();
    });
  });

  syncServiceCards();
  mobileServices.addEventListener("change", syncServiceCards);
})();
