/** Coupes affichées dans un élément : palier de l'image, « gris » tant qu'elle n'est pas gagnée. */
export const cupsIn = (el: Element): string[] =>
  [...el.querySelectorAll('img[src*="/rewards/cups/"]')].map((img) => {
    const tier = /cups\/(\w+)\.webp/.exec(img.getAttribute('src') ?? '')?.[1] ?? '';
    return img.classList.contains('grayscale') ? `${tier} gris` : tier;
  });
