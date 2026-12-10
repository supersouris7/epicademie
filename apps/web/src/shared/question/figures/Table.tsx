import { type Of } from './common.ts';

/** Tableau. */
export function Table({ f }: { f: Of<'table'> }) {
  return (
    <table
      className={`mx-auto border-collapse text-lg ${(f.rows[0]?.length ?? 0) > 5 ? 'phone:text-sm' : 'phone:text-base'}`}
    >
      <tbody>
        {f.rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => {
              const head = f.header && j === 0;
              return head ? (
                <th
                  key={j}
                  className="border-outline bg-surface border-2 phone:px-1.5 phone:py-1 px-3 py-2 text-left font-bold"
                >
                  {cell}
                </th>
              ) : (
                <td key={j} className="border-outline border-2 phone:px-1.5 phone:py-1 px-3 py-2 text-center font-bold">
                  {cell}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
