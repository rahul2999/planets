'use strict';

const wheel = document.querySelector('#wheel');
const list = document.querySelector('#list');
const { sample, signs, rising } = chart;
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');

function point(degrees, radius) {
  const rad = degrees * Math.PI / 180;
  return [-Math.cos(rad) * radius, Math.sin(rad) * radius];
}

function line(degrees, start, end) {
  const [x1, y1] = point(degrees, start);
  const [x2, y2] = point(degrees, end);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

function star(x, y, size) {
  return `<path transform="translate(${x} ${y}) scale(${size})"
    d="M0 -1Q.08 -.08 .78 0Q.08 .08 0 1Q-.08 .08 -.78 0Q-.08 -.08 0 -1"/>`;
}

// Draw static geometry once. The buttons provide the wheel's keyboard equivalent.
function drawWheel() {
  wheel.innerHTML = `
    <circle r="250" class="paper"/>
    <circle r="241" class="sky"/>
    <circle r="201" class="paper"/>
    <g class="brass">
      <circle r="249"/><circle r="237"/><circle r="205"/>
      ${repeat(12, i => line(i * 30, 201, 241))}
      ${repeat(72, i => line(i * 5, i % 3 ? 195 : 190, 201))}
    </g>
    <g class="grid">
      <circle r="185"/><circle r="115"/><circle r="87"/>
      ${repeat(12, i => line(i * 30, 87, 201))}
    </g>
    ${repeat(12, i => {
      const mid = i * 30 + 15;
      const sign = (i + rising) % signs.length;
      return `<text class="zodiac" transform="translate(${point(mid, 221)})">&#${9800 + sign};&#xfe0e;</text>
        <text class="number" transform="translate(${point(mid, 101)})">${i + 1}</text>`;
    })}
    <g class="ornament">
      ${repeat(12, i => star(...point(i * 30, 249), 7))}
      ${repeat(4, i => star(...point(i * 90 + 45, 292), 12))}
      ${repeat(4, i => star(...point(i * 90 + 41, 283), 4))}
    </g>
    <circle r="82" class="sky"/>
    <g class="brass">
      <circle r="77"/><circle r="48"/><circle r="45"/>
      ${repeat(48, i => line(i * 7.5, 52, i % 2 ? 58 : 68))}
    </g>
    <g class="ornament">${repeat(8, i => star(...point(i * 45, 68), 5))}</g>
    <text id="focus-symbol" y="2"></text>
    ${sample.map((body, i) => `
      <g class="marker ${body.name}" data-index="${i}">
        ${line(body.angle, 169, 201)}
        <circle r="3" transform="translate(${point(body.angle, 199)})"/>
        <g transform="translate(${point(body.angle, 150)})">
          <circle r="23" class="disc"/>
          <text y="1">${body.symbol}&#xfe0e;</text>
        </g>
      </g>`).join('')}`;
}

function select(index) {
  const body = sample[index];
  list.querySelectorAll('button').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
  });
  wheel.querySelectorAll('.marker').forEach((marker, i) => {
    marker.classList.toggle('active', i === index);
  });
  document.querySelector('#focus-symbol').textContent = body.symbol + '\ufe0e';
  document.querySelector('#placement').textContent = `${body.name} in ${body.sign} · House ${body.house}`;
  document.querySelector('#meaning').textContent = body.prompt;
}

drawWheel();
sample.forEach((body, i) => {
  const button = document.createElement('button');
  button.className = 'line ' + body.name;
  button.setAttribute('aria-label', `${body.name}, ${body.sign}, ${body.position}, house ${body.house}`);
  button.innerHTML = `
    <span><b aria-hidden="true">${body.symbol}&#xfe0e;</b>${body.name}</span>
    <span><i aria-hidden="true">&#${9800 + body.index};&#xfe0e;</i>${body.sign}</span>
    <span>${body.position}</span><span>${body.house}</span>`;
  button.addEventListener('click', () => select(i));
  list.append(button);
});
wheel.addEventListener('click', event => {
  const marker = event.target.closest('.marker');
  if (marker) select(Number(marker.dataset.index));
});
select(0);

const theme = document.querySelector('#theme');
theme.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark');
  theme.setAttribute('aria-pressed', String(dark));
});
document.querySelector('#guide').addEventListener('click', () => {
  document.querySelector('dialog').showModal();
});
