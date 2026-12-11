export function filterCards(query, selector = '.anime-card') {
  const normalized = query.trim().toLowerCase();
  const cards = document.querySelectorAll(selector);
  let matches = 0;
  cards.forEach(card => {
    const visible = !normalized || card.textContent.toLowerCase().includes(normalized);
    card.hidden = !visible;
    if (visible) matches += 1;
  });
  return matches;
}
