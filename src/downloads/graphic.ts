import { saveFile } from './reports';

export function exportGraphic(source: SVGSVGElement, name: string, png = false) {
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
  for (const target of copy.querySelectorAll('path[data-sign]')) target.remove();
  copy.setAttribute('width', '1000');
  copy.setAttribute('height', '1000');
  copy.removeAttribute('aria-hidden');
  const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  const box = source.viewBox.baseVal;
  for (const key of ['x', 'y', 'width', 'height'] as const) background.setAttribute(key, String(box[key]));
  background.setAttribute('fill', getComputedStyle(source.closest('article') ?? source).backgroundColor);
  copy.prepend(background);
  const content = new XMLSerializer().serializeToString(copy);
  if (!png) return saveFile('planets-' + name + '.svg', content, 'image/svg+xml');
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, 1600, 1600);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'planets-' + name + '.png';
    link.click();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(content);
}
