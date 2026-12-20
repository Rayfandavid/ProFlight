(() => {
  const dialog = document.querySelector('.product-preview');
  const trigger = document.querySelector('#open-product-preview');
  if (!dialog || !trigger) return;

  const products = [
    ['Helmet', 'helmet-pexels.jpg', 'A closer look at the protective silhouette that anchors the X7 concept.'],
    ['Cockpit', 'tile-handlebars.jpg', 'Handlebars and controls frame the rider’s connection to the bike.'],
    ['Wheels', 'tile-wheel.jpg', 'A study of the wheel and its relationship to the road.'],
    ['Hydration', 'tile-bottle.jpg', 'On-bike hydration for the long way around.'],
    ['Footwear', 'tile-shoes.jpg', 'Cycling footwear viewed at the point of contact with the pedal.'],
    ['Pedals', 'tile-pedal.jpg', 'A closer view of the connection between rider and drivetrain.'],
    ['Race suit', 'ride-suit.jpg', 'A cycling kit reference focused on the rider’s silhouette.']
  ];
  const image = dialog.querySelector('.preview-image');
  const title = dialog.querySelector('#preview-title');
  const description = dialog.querySelector('.preview-description');
  const count = dialog.querySelector('.preview-count');
  const options = dialog.querySelector('.preview-options');
  let current = 0;

  const buttons = products.map(([name], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => select(index));
    options.append(button);
    return button;
  });

  function select(index) {
    current = (index + products.length) % products.length;
    const [name, file, detail] = products[current];
    image.src = `assets/images/${file}`;
    image.alt = `${name} cycling reference`;
    title.textContent = name;
    description.textContent = detail;
    count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(products.length).padStart(2, '0')}`;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
  }

  trigger.addEventListener('click', () => {
    select(current);
    dialog.showModal();
  });
  dialog.querySelector('.preview-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.preview-prev').addEventListener('click', () => select(current - 1));
  dialog.querySelector('.preview-next').addEventListener('click', () => select(current + 1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => trigger.focus());
})();
