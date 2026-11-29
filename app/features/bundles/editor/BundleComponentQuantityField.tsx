export interface BundleComponentQuantityFieldProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

export function BundleComponentQuantityField({ quantity, onChange }: BundleComponentQuantityFieldProps) {
  return <span className="sb-quantity-field">
    <span className="sb-field-label" aria-hidden="true"><s-text color="subdued">Quantity</s-text></span>
    <s-number-field label="Quantity" labelAccessibilityVisibility="exclusive"
      value={String(quantity)} min={1} max={2000} step={1}
      onChange={(event) => onChange(normalizeQuantity(Number(event.currentTarget.value)))} />
  </span>;
}

function normalizeQuantity(value: number): number {
  if (!Number.isSafeInteger(value)) return 1;
  return Math.min(2000, Math.max(1, value));
}
