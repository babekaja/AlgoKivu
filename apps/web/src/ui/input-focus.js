// Only a deliberate jump (a field number or form validation) may scroll.
// Normal typing and saving must never move focus to a different element.
export function focusField(field) {
  if (!field) return;
  if (document.activeElement !== field) field.focus({ preventScroll: true });
  const view = window.visualViewport;
  const top = (view?.offsetTop ?? 0) + 14;
  const bottom = (view?.offsetTop ?? 0) + (view?.height ?? window.innerHeight) - 14;
  const bounds = field.getBoundingClientRect();
  if (bounds.bottom > bottom || bounds.top < top)
    field.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
}
