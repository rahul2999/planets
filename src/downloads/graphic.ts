import { saveFile } from './reports';

export function exportGraphic(source: SVGSVGElement, name: string) {
  const copy = source.cloneNode(true) as SVGSVGElement;
  const originals = [source, ...source.querySelectorAll('*')];
  [copy, ...copy.querySelectorAll('*')].forEach((node, i) => {
    const style = getComputedStyle(originals[i]);
    for (const key of [
      'fill',
      'stroke',
      'stroke-width',
      'text-anchor',
      'dominant-baseline',
      'font-family',
      'font-weight',
      'font-size',
    ]) {
      node.setAttribute(key, style.getPropertyValue(key));
    }
    node.removeAttribute('class');
  });
  copy.setAttribute('width', '1000');
  copy.setAttribute('height', '1000');
  copy.removeAttribute('aria-hidden');
  const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  const box = source.viewBox.baseVal;
  for (const key of ['x', 'y', 'width', 'height'] as const) background.setAttribute(key, String(box[key]));
  background.setAttribute('fill', getComputedStyle(source.closest('article') ?? source).backgroundColor);
  copy.prepend(background);
  saveFile('planets-' + name + '.svg', new XMLSerializer().serializeToString(copy), 'image/svg+xml');
}
