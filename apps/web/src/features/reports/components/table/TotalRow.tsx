import { Money } from "@/components/common/Money.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { TotalRowProps } from "../../types.ts";

export const TotalRow = ({ label, amount, emphasis = false }: TotalRowProps) => (
  <tr className={mergeClassNames("border-t border-border font-medium", emphasis && "border-t-2 font-semibold")}>
    <th scope="row" className="py-2 pr-4 text-left">
      {label}
    </th>
    <td className="py-2 text-right">
      <Money amount={amount} />
    </td>
  </tr>
);
