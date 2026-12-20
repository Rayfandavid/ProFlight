(() => {
  const categories = [
    { name: 'Protection', image: 'helmet-pexels.jpg', items: [
      ['X7 helmet study', 'helmet-pexels.jpg', 'Helmet silhouette and shell design reference.'],
      ['Knee guards', 'protection-knee.jpg', 'A visual reference for knee coverage on trail rides.'],
      ['Elbow guards', 'elbow-guards-worn-closeup.jpg', 'A close-up of a skater adjusting worn elbow pads, shown as a protective gear reference.'],
      ['Shin guards', 'protection-shin.jpg', 'A visual reference for extended lower-leg coverage.'],
      ['Cycling gloves', 'cycling-gloves-photo.jpg', 'A cycling glove at the handlebar contact point.']
    ] },
    { name: 'Cockpit', image: 'tile-handlebars.jpg', items: [
      ['Handlebar study', 'tile-handlebars.jpg', 'A close look at the rider’s contact point with the bike.'],
      ['Cockpit detail', 'ride-handlebar.jpg', 'A closer photographic study of the handlebar assembly.']
    ] },
    { name: 'Wheels', image: 'tile-wheel.jpg', items: [
      ['Wheel study', 'tile-wheel.jpg', 'A low-light study of bicycle wheel form.']
    ] },
    { name: 'Apparel', image: 'ride-suit.jpg', items: [
      ['Race kit study', 'ride-suit.jpg', 'A cycling apparel reference on the road.'],
      ['Cycling footwear', 'tile-shoes.jpg', 'A shoe and pedal contact-point reference.']
    ] },
    { name: 'Pedals', image: 'tile-pedal.jpg', items: [
      ['Pedal study', 'tile-pedal.jpg', 'A close view of a cyclist’s pedal contact point.'],
      ['Pedal detail', 'ride-pedal.jpg', 'A selective-focus reference for pedal design.']
    ] },
    { name: 'Hydration', image: 'tile-bottle.jpg', items: [
      ['Bottle on frame', 'tile-bottle.jpg', 'An on-bike hydration reference.']
    ] }
  ];
  const gallery = document.querySelector('.catalog-accordion');
  if (!gallery) return;
  const reset = document.querySelector('.catalog-reset');
  const grid = document.querySelector('.catalog-grid');
  const search = document.querySelector('#catalog-search');
  const heading = document.querySelector('#catalog-category');
  const results = document.querySelector('.catalog-results');
  const browser = document.querySelector('#catalog-browser');
  const modal = document.createElement('dialog');
  modal.className = 'catalog-detail';
  modal.setAttribute('aria-labelledby', 'catalog-detail-title');
  modal.innerHTML = '<button type="button" class="catalog-detail-close" aria-label="Close item details">&times;</button><img alt=""><div><p class="kicker"></p><h2 id="catalog-detail-title"></h2><p class="catalog-detail-description"></p><button type="button" class="demo-order-button">Order demo ↗</button></div>';
  document.body.append(modal);
  modal.querySelector('.catalog-detail-close').addEventListener('click', () => modal.close());
  const checkout = document.createElement('dialog');
  checkout.className = 'catalog-detail demo-checkout';
  checkout.setAttribute('aria-labelledby', 'demo-checkout-title');
  checkout.innerHTML = `<button type="button" class="catalog-detail-close" aria-label="Close demo checkout">&times;</button>
    <div><p class="kicker">Portfolio prototype</p><h2 id="demo-checkout-title">Demo checkout</h2>
    <p class="demo-checkout-item"></p>
    <form><label>Quantity <select name="quantity"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>
    <p class="demo-total" aria-live="polite"></p>
    <p class="demo-disclaimer">Stripe test checkout in USD. No real money is charged.</p>
    <p class="demo-error" role="alert" hidden></p>
    <p class="demo-status" role="status" hidden></p>
    <button class="demo-order-button" type="submit">Continue to Stripe</button></form></div>`;
  document.body.append(checkout);
  const demoForm = checkout.querySelector('form');
  const quantity = demoForm.elements.quantity;
  const error = checkout.querySelector('.demo-error');
  const submit = demoForm.querySelector('button[type="submit"]');
  let orderProduct = '';
  const updateTotal = () => {
    checkout.querySelector('.demo-total').textContent = 'Demo total: ' + (50 * Number(quantity.value)).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) + ' USD';
  };
  quantity.addEventListener('change', updateTotal);
  modal.querySelector('.demo-order-button').addEventListener('click', () => {
    orderProduct = modal.querySelector('h2').textContent;
    checkout.querySelector('.demo-checkout-item').textContent = orderProduct + ' · $50.00 USD demo unit price';
    demoForm.reset();
    demoForm.hidden = false;
    error.hidden = true;
    checkout.querySelector('.demo-status').hidden = true;
    updateTotal();
    checkout.showModal();
  });
  demoForm.addEventListener('submit', async event => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Opening checkout…';
    try {
      const response = await fetch('/api/stripe-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: orderProduct, quantity: Number(quantity.value) })
      });
      const data = await response.json();
      if (!response.ok || !data.redirect_url) throw new Error(data.error || 'Unable to start checkout.');
      window.location.assign(data.redirect_url);
    } catch (problem) {
      error.textContent = problem.message || 'Unable to start checkout.';
      error.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Continue to Stripe';
    }
  });
  checkout.querySelector('.catalog-detail-close').addEventListener('click', () => checkout.close());
  checkout.addEventListener('click', event => { if (event.target === checkout) checkout.close(); });
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  let selected = 'All products';
  let active = 0;
  let lastCard;
  modal.addEventListener('close', () => lastCard?.focus());

  function activate(index) {
    active = index;
    gallery.querySelectorAll('.catalog-panel').forEach((panel, i) => {
      panel.classList.toggle('is-active', i === active);
    });
  }
  function choose(name, scroll = false) {
    selected = name;
    heading.textContent = name;
    reset.hidden = name === 'All products';
    search.value = '';
    render();
    if (scroll) {
      heading.focus({ preventScroll: true });
      browser.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    }
  }
  categories.forEach((category, index) => {
    const panel = document.createElement('button');
    panel.type = 'button';
    panel.className = 'catalog-panel';
    panel.setAttribute('aria-label', 'Browse ' + category.name);
    const image = document.createElement('img');
    image.src = 'assets/images/' + category.image;
    image.alt = '';
    image.loading = 'lazy';
    const label = document.createElement('span');
    label.className = 'catalog-panel-label';
    label.textContent = category.name;
    const number = document.createElement('span');
    number.className = 'catalog-panel-number';
    number.textContent = String(index + 1).padStart(2, '0');
    panel.append(image, number, label);
    const previewCategory = () => {
      activate(index);
      if (selected !== category.name) choose(category.name);
    };
    panel.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') previewCategory();
    });
    panel.addEventListener('focus', previewCategory);
    panel.addEventListener('click', () => { activate(index); choose(category.name, true); });
    gallery.append(panel);
  });
  activate(0);
  reset.addEventListener('click', () => choose('All products'));
  function render() {
    const query = search.value.trim().toLowerCase();
    grid.replaceChildren();
    let total = 0;
    categories.filter(category => selected === 'All products' || selected === category.name).forEach(category => {
      category.items.forEach(([name, file, description]) => {
        if (query && ![name, category.name, description].join(' ').toLowerCase().includes(query)) return;
        total++;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'catalog-card';
        const image = document.createElement('img');
        image.src = 'assets/images/' + file;
        image.alt = '';
        image.loading = 'lazy';
        const meta = document.createElement('span');
        meta.className = 'catalog-card-meta';
        meta.textContent = category.name;
        const title = document.createElement('strong');
        title.textContent = name;
        card.append(image, meta, title);
        card.addEventListener('click', () => {
          lastCard = card;
          modal.querySelector('img').src = image.src;
          modal.querySelector('img').alt = name;
          modal.querySelector('.kicker').textContent = category.name;
          modal.querySelector('h2').textContent = name;
          modal.querySelector('.catalog-detail-description').textContent = description;
          modal.showModal();
        });
        grid.append(card);
      });
    });
    results.textContent = total ? total + (total === 1 ? ' item' : ' items') : 'No items found. Try another search or category.';
  }
  search.addEventListener('input', render);
  render();
})();
