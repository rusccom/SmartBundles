import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BundleComponentHeader } from "./BundleComponentHeader";
import { BundleDragHandle } from "./BundleDragHandle";
import { BundleVariantPickerModal } from "./BundleVariantPickerModal";
import { BundleComponentHealth } from "./BundleComponentHealth";
import { isSimpleBundleComponent } from "./bundle-component-presentation";
import type { EditorSelector } from "./editor.types";

export interface BundleComponentCardProps {
  selector: EditorSelector;
  index: number;
  currencyCode: string;
  locale: string;
  showDiscount: boolean;
  onOptions: (index: number, ids: string[]) => void;
  onQuantity: (index: number, quantity: number) => void;
  onDiscount: (index: number, discountPercent: string) => void;
  onRemove: (index: number) => void;
}

export function BundleComponentCard(props: BundleComponentCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: props.selector.key });
  const modalId = `bundle-component-variants-${props.selector.key}`;
  const style = { transform: CSS.Transform.toString(transform), transition };
  const className = `sb-component${isDragging ? " sb-component-dragging" : ""}`;
  const dragHandle = <BundleDragHandle {...{ attributes, listeners, setActivatorNodeRef }} title={props.selector.productTitle} />;
  return <>
    <article ref={setNodeRef} style={style} className={className}>
      <s-box background="base" borderColor="base" borderWidth={props.index ? "base none none" : "none"}>
        <BundleComponentHeader {...props} modalId={modalId} dragHandle={dragHandle} />
        <div className="sb-component-health"><BundleComponentHealth selector={props.selector} /></div>
      </s-box>
    </article>
    {!isSimpleBundleComponent(props.selector)
      ? <BundleVariantPickerModal {...props} modalId={modalId} /> : null}
  </>;
}
