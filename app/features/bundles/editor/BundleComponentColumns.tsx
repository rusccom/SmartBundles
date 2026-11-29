export interface BundleComponentColumnsProps {
  showDiscount: boolean;
}

export function BundleComponentColumns({ showDiscount }: BundleComponentColumnsProps) {
  return <div className="sb-component-columns" aria-hidden="true">
    <s-box borderWidth="none none base" borderColor="base">
      <div className="sb-component-row">
        <span className="sb-component-info"><s-text color="subdued">Product</s-text></span>
        <span className="sb-component-controls">
          <span className="sb-quantity-field"><s-text color="subdued">Quantity</s-text></span>
          {showDiscount ? <span className="sb-discount-field"><s-text color="subdued">Discount</s-text></span> : null}
        </span>
      </div>
    </s-box>
  </div>;
}
