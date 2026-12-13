function followLegacyLink() {
  const target = document.getElementById(location.hash.slice(1));
  const link = target?.querySelector('a[data-legacy]');
  if (link) location.replace(link.href);
}

const instruction = document.querySelector('[data-legacy-instruction]');
if (instruction) {
  const target = new URL(instruction.href);
  const hash = location.hash.slice(1);
  target.search = location.search;
  if (instruction.dataset.stepIds.split(' ').includes(hash)) target.hash = hash;
  location.replace(target.href);
} else {
  followLegacyLink();
  window.addEventListener('hashchange', followLegacyLink);
}
