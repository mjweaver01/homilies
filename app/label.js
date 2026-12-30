// Names the homily whose pane is pointed at, and lights the pane of the title that is pointed at.
// The names are read from the list, so a homily that joins an open page has its label too, and a
// screen reader, for which the list is the way in, hears each title once.
export function label(document) {
  const figure = document.querySelector('.hero figure'), rose = figure?.querySelector('.rose'), list = document.querySelector('.list');
  if (!rose || !list) return;
  const address = (a) => new URL(a.getAttribute('href'), document.baseURI).href;
  const twin = (a, among) => [...among].find((other) => address(other) === address(a));
  const tip = Object.assign(document.createElement('div'), { className: 'label' });
  tip.setAttribute('aria-hidden', 'true');
  figure.append(tip);

  // Over the middle of the pane, or under it where there is no room above, and always inside the page.
  function place(pane) {
    const box = pane.getBoundingClientRect(), from = figure.getBoundingClientRect(), GAP = 6, EDGE = 8;
    const { offsetWidth: wide, offsetHeight: tall } = tip, page = document.documentElement.clientWidth;
    const x = Math.max(EDGE, Math.min(box.left + box.width / 2 - wide / 2, page - wide - EDGE));
    const y = box.top - GAP - tall >= EDGE ? box.top - GAP - tall : box.bottom + GAP;
    tip.style.transform = `translate(${Math.round(x - from.left)}px, ${Math.round(y - from.top)}px)`;
  }
  const hide = () => tip.classList.remove('on');
  rose.addEventListener('pointerover', ({ target }) => {
    const pane = target.closest('.glass>a'), row = pane && twin(pane, list.querySelectorAll('li a'));
    if (!row) { hide(); return; }
    const [name, day] = ['b', 'small'].map((tag) => document.createElement(tag));
    name.textContent = row.querySelector('.t').firstChild.textContent; // without the colon before a second line
    day.textContent = row.querySelector('time').textContent;
    tip.replaceChildren(name, day);
    place(pane);
    tip.classList.add('on');
  });
  rose.addEventListener('pointerleave', hide);

  const light = (row) => {
    for (const a of rose.querySelectorAll('.lit')) a.classList.remove('lit');
    if (row) twin(row, rose.querySelectorAll('.glass>a'))?.classList.add('lit');
  };
  list.addEventListener('pointerover', ({ target }) => light(target.closest('li a')));
  list.addEventListener('pointerleave', () => light());
  list.addEventListener('focusin', ({ target }) => light(target.closest('li a')));
  list.addEventListener('focusout', () => light());
}
