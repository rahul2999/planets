import { signs } from '../../astrology/chart';
import { grahaArudhas } from '../../astrology/graha';
import { planets, type Sky } from '../../astrology/sky';
import { ScrollRegion } from '../../components/ScrollRegion';
export function Graha({ data }: { data: Sky }) {
  return (
    <>
      <h3 id="graha" tabIndex={-1}>
        Graha Arudhas
      </h3>
      <p>
        Read each row from the planet’s own sign to its projection. The stronger sign comes first. A star
        marks an axis adjustment.
      </p>
      <ScrollRegion label="Planet projections">
        <table>
          <thead>
            <tr>
              <th>Planet</th>
              <th>Primary</th>
              <th>Second</th>
            </tr>
          </thead>
          <tbody>
            {grahaArudhas(data).map((row, i) => (
              <tr key={planets[i]}>
                <th scope="row">{planets[i]}</th>
                {row.map((r) => (
                  <td key={r.via}>
                    {signs[r.via]} → {signs[r.index]}
                    {r.adjusted ? ' *' : ''}
                  </td>
                ))}
                {row.length === 1 && <td>—</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </>
  );
}
