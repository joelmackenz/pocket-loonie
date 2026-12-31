/** Scrolls up to the Dropdown with this id, near the top of the page, and opens it. */
export function openTopMenu(id) {
  const menu = document.getElementById(id);
  menu.open = true;
  menu.querySelector('summary').focus({ preventScroll: true }); // or it would cut the smooth scroll short
  scrollTo({ top: 0, behavior: 'smooth' });
}
