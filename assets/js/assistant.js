(() => {
  const widget = document.querySelector('#product-assistant');
  if (!widget) return;
  const panel = widget.querySelector('.assistant-panel');
  const toggle = widget.querySelector('.assistant-toggle');
  const close = widget.querySelector('.assistant-close');
  const form = widget.querySelector('.assistant-form');
  const input = widget.querySelector('input');
  const messages = widget.querySelector('.assistant-messages');
  const suggestions = widget.querySelector('.assistant-suggestions');

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close product assistant' : 'Open product assistant');
    if (open) input.focus();
    else toggle.focus();
  }
  function addMessage(text, user = false) {
    const message = document.createElement('p');
    message.className = 'assistant-message' + (user ? ' is-user' : '');
    message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
  }
  function guide(question) {
    const q = question.toLowerCase();
    if (/price|cost|pricing|how much/.test(q)) return 'Prices have not been confirmed for this concept. Product details are available in the catalog.';
    if (/knee|elbow|shin|glove|pads|guards/.test(q)) return 'The Protection category includes concept knee guards, elbow guards, shin guards and cycling gloves. Open Catalog and select Protection to see them. Final specifications are not confirmed.';
    if (/helmet|x7|protection/.test(q)) return 'The ProFlight X7 is a road helmet design concept focused on form, ventilation and fit. Final specifications are not yet confirmed. See Details for the design study.';
    if (/catalog|product|browse|category|categories/.test(q)) return 'The catalog covers Protection, Cockpit, Wheels, Apparel, Pedals and Hydration. Open Catalog in the navigation to explore each category.';
    if (/fit|size|sizing/.test(q)) return 'Fit is a design priority for the X7. Sizing information has not been confirmed yet.';
    if (/air|ventilat|cool/.test(q)) return 'Airflow is part of the X7 design study. Confirmed ventilation specifications are not available yet.';
    return 'I can help with the X7 design and the catalog categories. Try asking about the helmet, fit, airflow or available categories.';
  }
  function ask(question) {
    question = question.trim();
    if (!question) return;
    addMessage(question, true);
    input.value = '';
    suggestions.hidden = true;
    addMessage(guide(question));
  }
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  widget.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    ask(input.value);
  });
  suggestions.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => ask(button.textContent));
  });
})();
