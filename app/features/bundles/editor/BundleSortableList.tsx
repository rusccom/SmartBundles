import { closestCenter, DndContext } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { BundleComponentCard } from "./BundleComponentCard";
import { BundleComponentColumns } from "./BundleComponentColumns";
import { bundleDndAnnouncements, bundleScreenReaderInstructions } from "./bundle-dnd-announcements";
import { useBundleDnd } from "./useBundleDnd";
import type { BundleEditorController } from "./useBundleEditorController";

export interface BundleSortableListProps {
  controller: BundleEditorController;
  currencyCode: string;
  locale: string;
}

export function BundleSortableList({ controller, currencyCode, locale }: BundleSortableListProps) {
  const dnd = useBundleDnd(controller.reorder);
  const selectors = controller.draft.selectors;
  const accessibility = { announcements: bundleDndAnnouncements(selectors),
    screenReaderInstructions: bundleScreenReaderInstructions };
  return <DndContext sensors={dnd.sensors} collisionDetection={closestCenter}
    accessibility={accessibility} onDragEnd={dnd.onDragEnd}>
    <SortableContext items={selectors.map(({ key }) => key)} strategy={verticalListSortingStrategy}>
      {selectors.length ? componentRows({ controller, currencyCode, locale }) : null}
    </SortableContext>
  </DndContext>;
}

function componentRows({ controller, currencyCode, locale }: BundleSortableListProps) {
  const showDiscount = controller.draft.pricingMode === "DYNAMIC";
  return <s-box border="base" borderRadius="base" overflow="hidden">
    <BundleComponentColumns showDiscount={showDiscount} />
    {controller.draft.selectors.map((selector, index) =>
      <BundleComponentCard key={selector.key} selector={selector} index={index}
        currencyCode={currencyCode} locale={locale} showDiscount={showDiscount}
        onOptions={controller.options} onQuantity={controller.quantity}
        onDiscount={controller.discount} onRemove={controller.remove} />)}
  </s-box>;
}
