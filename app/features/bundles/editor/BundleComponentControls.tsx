import { BundleComponentDiscountField } from "./BundleComponentDiscountField";
import { BundleComponentQuantityField } from "./BundleComponentQuantityField";
import type { EditorSelector } from "./editor.types";

export interface BundleComponentControlsProps {
  selector: EditorSelector;
  showDiscount: boolean;
  onQuantity: (quantity: number) => void;
  onDiscount: (discountPercent: string) => void;
}

export function BundleComponentControls(props: BundleComponentControlsProps) {
  return <div className="sb-component-controls">
    <BundleComponentQuantityField quantity={props.selector.quantity} onChange={props.onQuantity} />
    {props.showDiscount
      ? <BundleComponentDiscountField value={props.selector.discountPercent} onChange={props.onDiscount} />
      : null}
  </div>;
}
