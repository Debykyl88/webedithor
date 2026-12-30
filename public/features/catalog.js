// Hash navigation keeps links shareable and lets the browser handle Back and Forward.
const groups = [...document.querySelectorAll('.grupo')];
const links = [...document.querySelectorAll('nav a')];
const toggle = document.querySelector('.toggle');
const search = document.querySelector('input[type=search]');
const nav = document.querySelector('nav');
const pager = document.querySelector('.pager');
const lang = document.querySelector('.lang');
const mobile = matchMedia('(max-width:820px)');
// Observe the stationary stage, never the element that moves into view.
const observer = new IntersectionObserver(records => {
  for (const record of records) {
    if (record.intersectionRatio < 0.45) continue;
    record.target.firstElementChild.classList.add('in', 't3-in');
    observer.unobserve(record.target);
  }
}, { threshold: 0.45 });
function activateCards(group) {
  observer.disconnect();
  medirLineas(group);
  for (const button of group.querySelectorAll('#anim-hover button.fx, .fx-variants-hover')) {
    let timer;
    button.onclick = () => {
      clearTimeout(timer);
      button.classList.add('testing');
      timer = setTimeout(() => button.classList.remove('testing'), 950);
    };
  }
  for (const button of group.querySelectorAll('[data-play]')) {
    const stage = button.closest('article').querySelector('.stage');
    let subject = stage.firstElementChild;
    subject.classList.remove('in');
    observer.observe(stage);
    button.onclick = () => {
      observer.unobserve(stage);
      const fresh = subject.cloneNode(true);
      fresh.classList.remove('in', 't3-in');
      subject.replaceWith(fresh);
      if (fresh.hasAttribute('data-3d')) fresh.getBoundingClientRect();
      fresh.classList.add('in', 't3-in');
      subject = fresh;
    };
  }
}
const textGroup = document.getElementById('anim-text');
new ResizeObserver(() => {
  if (!textGroup.hidden) medirLineas(textGroup);
}).observe(textGroup);

// Isolate complete page layouts without introducing a second scrolling area.
// Resolve viewport lengths against the catalog before sizing the frame to its content.
function fitPage(frame) {
  const doc = frame.contentDocument;
  const style = doc?.querySelector('style');
  if (!style || !doc.body.firstElementChild) return;
  style.textContent = style.textContent.replace(/(\d+(?:\.\d+)?)[dsl]?vh\b/g, 'calc($1 * var(--unit))');
  const root = doc.body.firstElementChild;
  root.style.minHeight = '0';
  doc.documentElement.style.setProperty('--unit', window.innerHeight / 100 + 'px');
  const container = frame.closest('.grupo');
  const picker = container.querySelector('.picker select');
  const stride = Number(picker?.dataset.stride || 1);
  if (picker && picker.options.length * stride === root.children.length) {
    const hide = doc.createElement('style');
    hide.textContent = '.n0 > [hidden] {display:none!important}';
    doc.head.append(hide);
    picker.onchange = () => {
      [...root.children].forEach((section, index) => {
        section.hidden = Math.floor(index / stride) !== picker.selectedIndex;
      });
    };
    picker.onchange();
  } else if (picker) {
    picker.parentElement.hidden = true;
  }
  doc.addEventListener('click', e => {
    if (e.target.closest('a')) e.preventDefault();
  });
  const measure = () => {
    const height = Math.ceil(root.getBoundingClientRect().height);
    if (height > 0) frame.style.height = height + 'px';
  };
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(root);
  frame.contentWindow.addEventListener('pagehide', () => resize.disconnect(), { once:true });
}

function mountExample(group) {
  const component = group.querySelector('[data-component]');
  if (component) {
    const template = component.querySelector('template');
    if (template) {
      template.replaceWith(template.content.cloneNode(true));
      examples[component.dataset.component]?.();
    }
    return;
  }
  const sample = group.querySelector('template');
  if (!sample || group.querySelector('iframe')) return;
  const frame = sample.content.firstElementChild.cloneNode();
  const replay = group.querySelector('[data-repetir]');
  if (replay) {
    replay.hidden = false;
    replay.onclick = () => group.querySelector('iframe').replaceWith(sample.content.cloneNode(true));
  } else {
    frame.addEventListener('load', () => fitPage(frame));
  }
  sample.after(frame);
}
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const entries = links.map(link => {
  const target = document.getElementById(link.hash.slice(1));
  const text = normalize([link.parentElement.querySelector('summary').firstChild.data,
    target.id, target.textContent].join(' '));
  return { link, target, text };
});
function filter() {
  const words = normalize(search.value).trim().split(/\s+/);
  for (const { link, text } of entries) link.hidden = !words.every(word => text.includes(word));
  for (const category of nav.querySelectorAll('.category')) {
    const count = category.querySelectorAll('a:not([hidden])').length;
    category.hidden = !count;
    category.open = Boolean(search.value.trim()) || Boolean(category.querySelector('[aria-current]'));
    category.querySelector('span').textContent = count;
  }
  nav.querySelector('[role=status]').hidden = links.some(link => !link.hidden);
  nav.scrollTop = 0;
}
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  if (open && !mobile.matches) search.focus();
}
function show(focus = false) {
  const entry = entries.find(item => item.link.hash === location.hash)
    || (location.hash === '#probar' ? entries.find(item => item.target.id === 'editor-canvas') : entries[0]);
  const { link, target } = entry;
  const current = target.closest('.grupo');
  for (const group of groups) {
    group.hidden = group !== current;
    if (group.hidden) {
      group.querySelector('iframe')?.remove();
      const picker = group.querySelector('.picker select');
      if (picker) picker.onchange = null;
    }
  }
  activateCards(current);
  mountExample(current);
  const index = links.indexOf(link);
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
  if (link.hidden) {
    search.value = '';
    filter();
  }
  if (!search.value.trim()) {
    for (const category of nav.querySelectorAll('.category')) category.open = category.contains(link);
  }
  link.parentElement.open = true;
  menu(false);
  const box = link.getBoundingClientRect(), bounds = nav.getBoundingClientRect();
  if (box.top < bounds.top || box.bottom > bounds.bottom) nav.scrollTop += box.top - bounds.top - nav.clientHeight / 3;
  lang.hash = link.hash;
  for (const [i, a] of [...pager.children].entries()) {
    const next = links[index + (i ? 1 : -1)];
    a.hidden = !next;
    if (next) {
      a.href = next.hash;
      a.textContent = i ? next.textContent + ' →' : '← ' + next.textContent;
    }
  }
  if (focus) {
    const heading = target.querySelector('h2,h3');
    heading.tabIndex = -1;
    heading.focus({ preventScroll:true });
  }
  if (target === current || location.hash === '#probar') window.scrollTo(0, 0);
  else target.scrollIntoView();
}

document.body.classList.add('enhanced');
toggle.hidden = search.parentElement.hidden = pager.hidden = false;
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
search.oninput = filter;
search.onkeydown = event => {
  if (event.key === 'Enter') links.find(link => !link.hidden)?.click();
};
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === '/' && event.target !== search) {
    event.preventDefault();
    menu(true);
    search.focus();
  } else if (event.key === 'Escape') {
    if (search.value) {
      search.value = '';
      filter();
    } else if (mobile.matches) {
      menu(false);
      toggle.focus();
    } else search.blur();
  }
});
nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link && link.hash === location.hash && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    show(true);
  }
});
window.addEventListener('hashchange', () => show(true));
show();
