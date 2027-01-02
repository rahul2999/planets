import { Modal } from '../../components/Modal';

export function ChartGuide({ close }: { close: () => void }) {
  return (
    <Modal title="Chart guide" close={close}>
      <p>
        Enter a date, local time and birthplace for a personal chart. For the current sky, choose{' '}
        <strong>Sky snapshot</strong>. It uses the city on the Panchang card and defaults to London. Refresh
        sky updates the time. Save keeps that instant.
      </p>
      <p>
        Refreshing Charts reopens the current reading in this tab. Choose Save to keep it in your library.
        Private sessions clear on refresh.
      </p>
      <p>
        Choose <strong>Summary</strong> for your birth chart at a glance. Select a result to see its
        calculation. Tap a section above the chart or use <strong>Tools</strong> to search by topic. The three
        dots next to a birth chart open New chart and Print.
      </p>
      <h3>Start with D1 and D9</h3>
      <p>
        D1 (Rashi) maps the sky at birth. D9 (Navamsha) divides each sign into nine parts. Select a planet to
        follow it across both charts. Choose a chart title to replace it or use Add chart below the stack.
      </p>
      <p>
        Uranus, Neptune and Pluto show their positions alongside the nine grahas. To hide them, turn off
        <strong> Outer planets</strong> in Appearance or Positions. This leaves traditional readings
        unchanged.
      </p>
      <p>
        Tap a house or sign to make it the first house, marked <strong>H1</strong>. <strong>Asc</strong> stays
        on the original ascendant. The selector lists the original house numbers and signs. Reset returns to
        the original view. This change applies only to that division while the chart is open. Birth data,
        reports and timing stay unchanged.
      </p>
      <p>
        <strong>Asc</strong> marks the rising sign, or Lagna. In a North Indian chart the top diamond is house
        1. Count counterclockwise. The numbers identify signs, from Aries (1) to Pisces (12). South and East
        Indian charts keep signs fixed.
      </p>
      <p>
        On the wheel each sign spans 30 degrees. A line connects each planet to its exact position. Rahu and
        Ketu are opposite lunar nodes. ℞ marks retrograde motion.
      </p>
      <h3>Read the tables</h3>
      <p>
        Scroll sideways for more columns. A Nakshatra is one of 27 divisions of the zodiac. Each has four
        quarters called Padas. Each division shows the Lagna and Moon stars and the Pada and lord for every
        planet. Tap the stars above the diagram to see all 27 Nakshatras and their occupants.
      </p>
      <h3>What the terms mean</h3>
      <p>
        A Graha is a planet, luminary or lunar node. A Rashi is a sign. A Bhava is a house. A Varga is a
        division of the birth chart. A Yoga here is a traditional combination of placements. Select Yogas on a
        chart to see possible benefits and challenges. Open the planet row to see the houses involved. Choose
        a division to compare its matches with the birth chart.
      </p>
      <p>
        Open chart settings to change the zodiac offset, node calculation, house system, Dasha year or lunar
        month. Save a named profile to compare two methods on the same birth. Positions shows house
        boundaries. Chart cards keep sign placements.
      </p>
      <p>
        In Analysis, Shadbala measures position, direction, time, motion, natural strength and aspects. Choose
        a planet to inspect each part. One Rupa equals 60 Virupas.
      </p>
      <h3>Explore a date</h3>
      <p>
        <strong>Timing</strong> shows Dashas, or periods ruled by planets. Open any period to see its
        subdivisions. Pick a transit event to inspect the planets and active period together.
      </p>
      <p>
        <strong>Panchang</strong> shows the weekday, lunar day, lunar mansion, Yoga and Karana. The Muhurta
        finder matches planetary hours with the time windows you choose.
      </p>
      <h3>Compare two charts</h3>
      <p>
        Choose both charts on Home. Use open chart adds your current reading. Search saved charts or enter
        either birth without saving. Switch both diagrams between D1 and D9. Tap either diagram to enlarge it.
        Matching uses the D1 Moon positions and the first chart’s settings. Ashtakoota scores eight factors.
        Tamil Porutham uses ten checks. Change the scoring order with Swap roles. The text report omits names
        and notes.
      </p>
      <p>
        In Research, filter My charts or Practice by planet, star, Pada and Karaka. Add two results to a pair,
        then choose Review pair to check the choices on Home. Compare charts opens them together in Charts.
        Back to single chart returns to your previous reading.
      </p>
      <h3>How precise is my chart?</h3>
      <p>
        In a test of 804 dates from 1900 to 2100, the Moon differed by up to 0.17 arcminutes from an
        independent calculation. Check your birth time, coordinates and time zone, especially near sign and
        division boundaries. Traditional interpretations cannot predict individual outcomes.
      </p>
      <h3>Customize your reading</h3>
      <p>
        Under the last chart, open Edit layout and choose Reading panels. Add or reorder the tables you want
        to see below your charts.
      </p>
      <h3>Keep a copy</h3>
      <p>
        Open Reports to choose sections, preview the pages and print or save a PDF. Names, birth details and
        notes start hidden. Review dates and positions before sharing.
      </p>
      <p>
        Save stores your chart in this browser. Export JSON to restore it later. Single-chart exports include
        names and notes. Under Saved, use Back up charts to leave those fields out.
      </p>
      <p>
        Planets · 0.1 prototype · City data © GeoNames contributors ·{' '}
        <a className="text-btn" href="./LICENSE.txt" target="_blank" rel="noreferrer">
          Copyright and third-party notices
        </a>
      </p>
    </Modal>
  );
}
