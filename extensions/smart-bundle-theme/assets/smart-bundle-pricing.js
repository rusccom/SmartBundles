const { formatMinor, selectedInput, sourceMinor } = window.SmartBundleCore;
const price = window.SmartBundlePrice;
const PRICE_CONTAINER = '[id^="price-"], [data-product-price], .product__price';

function bundleDiscount(element) {
  return price.percentValue(element.dataset.discountPercent);
}

function componentDiscount(component) {
  return price.percentValue(component?.dataset.discountPercent);
}

function inputSourceMinor(input, context) {
  return input && context ? sourceMinor(input.dataset.unitPrice, context.scale) : null;
}

function discountedActiveMinor(source, context, componentPercent, bundlePercent) {
  if (source === null || !context || componentPercent === null || bundlePercent === null) return null;
  return price.discountedMinor(source, String(componentPercent), String(bundlePercent));
}

function validContract(element, inputs, context) {
  const components = [...element.querySelectorAll("[data-component]")];
  if (bundleDiscount(element) === null || components.some((item) => componentDiscount(item) === null)) return false;
  if (!context) return false;
  if (element.dataset.priceMode === "fixed") return validFixedContract(element, context);
  if (element.dataset.priceMode !== "dynamic") return false;
  return inputs.every((input) => inputSourceMinor(input, context) !== null);
}

function validFixedContract(element, context) {
  const original = sourceMinor(element.dataset.originalAmount, context.scale);
  const final = sourceMinor(element.dataset.amount, context.scale);
  return original !== null && final !== null;
}

function optionText(element, input, context) {
  if (element.dataset.priceMode === "fixed") return "";
  const component = input?.closest("[data-component]");
  const current = discountedActiveMinor(
    inputSourceMinor(input, context), context, componentDiscount(component), bundleDiscount(element));
  return formatMinor(current, context) || element.dataset.priceUnavailable;
}

function lineTexts(element, component, input, context) {
  if (element.dataset.priceMode === "fixed") return { current: "", original: "" };
  if (!input || !context) return { current: "—", original: "" };
  const source = inputSourceMinor(input, context);
  const quantity = Number(component.dataset.quantity);
  const unit = discountedActiveMinor(source, context, componentDiscount(component), bundleDiscount(element));
  const total = unit === null ? null : unit * quantity;
  const current = formatMinor(Number.isSafeInteger(total) ? total : null, context) || element.dataset.priceUnavailable;
  const discounted = total !== null && total < source * quantity;
  return { current, original: discounted ? formatMinor(source * quantity, context) : "" };
}

function totals(element, components, context, complete) {
  if (element.dataset.priceMode === "fixed") return fixedTotals(element, context);
  if (!complete) return { current: "—", original: null };
  return dynamicTotals(element, components, context);
}

function previewTotals(element, components, context) {
  if (element.dataset.priceMode === "fixed") return fixedTotals(element, context);
  return resolvedDynamicTotals(element, components, context, previewInput);
}

function fixedTotals(element, context) {
  const percent = bundleDiscount(element);
  const original = fixedAmount(element.dataset.originalAmount, context);
  const current = fixedAmount(element.dataset.amount, context);
  return { current, original: percent ? original : null, globalDiscount: Boolean(percent) };
}

function fixedAmount(value, context) {
  const source = context ? sourceMinor(value, context.scale) : null;
  return formatMinor(source, context);
}

function dynamicTotals(element, components, context) {
  return resolvedDynamicTotals(element, components, context, selectedInput);
}

function resolvedDynamicTotals(element, components, context, resolveInput) {
  const globalPercent = bundleDiscount(element);
  if (globalPercent === null || !context) return null;
  const values = { original: 0, current: 0 };
  let discounted = globalPercent > 0;
  for (const component of components) {
    const source = inputSourceMinor(resolveInput(component, context), context);
    if (source === null) return null;
    const itemPercent = componentDiscount(component);
    const current = discountedActiveMinor(source, context, itemPercent, globalPercent);
    if (current === null) return null;
    discounted ||= itemPercent > 0;
    const quantity = Number(component.dataset.quantity);
    values.original += source * quantity;
    values.current += current * quantity;
  }
  return dynamicTotalResult(context, discounted, globalPercent > 0, values);
}

function previewInput(component, context) {
  const selected = selectedInput(component);
  if (selected) return selected;
  const inputs = [...component.querySelectorAll('[data-selector]:not(:disabled)')]
    .filter((input) => input.value && inputSourceMinor(input, context) !== null);
  return inputs.reduce((lowest, input) => lowerPriceInput(lowest, input, context), null);
}

function lowerPriceInput(lowest, input, context) {
  if (!lowest) return input;
  return inputSourceMinor(input, context) < inputSourceMinor(lowest, context) ? input : lowest;
}

function dynamicTotalResult(context, discounted, globalDiscount, values) {
  if (!Number.isSafeInteger(values.original) || !Number.isSafeInteger(values.current)) return null;
  return {
    current: formatMinor(values.current, context),
    original: discounted ? formatMinor(values.original, context) : null,
    globalDiscount,
  };
}

function productRoot(element) {
  return element.closest("product-info")
    || element.closest(".product__info-container")
    || element.parentElement;
}

function currentPrice(container) {
  const managed = container.querySelector("[data-current-price]");
  const sale = container.querySelector(".price--on-sale .price-item--sale");
  const regular = container.querySelector(".price__regular .price-item--regular");
  const generic = container.querySelector("[data-product-price], [data-price], .money");
  return managed || sale || regular || generic || fallbackContainer(container);
}

function fallbackContainer(container) {
  if (container.matches("[data-product-price], [data-price]")) return container;
  return container.matches(".product__price") && !container.children.length ? container : null;
}

function originalPrice(container) {
  return container.querySelector("[data-original-price]")
    || container.querySelector(".price--on-sale .price__sale .price-item--regular");
}

function discountBadge(element, anchor) {
  const percent = bundleDiscount(element);
  if (!anchor || !percent) return null;
  const badge = document.createElement("span");
  badge.className = "sb-discount-tag sb-price-discount";
  badge.style.setProperty("--sb-accent", getComputedStyle(element).getPropertyValue("--sb-accent"));
  badge.textContent = window.SmartBundleDom.fillTemplate(element.dataset.discountBadge, { discount: String(percent) });
  anchor.after(badge);
  return badge;
}

class SmartBundlePriceController {
  constructor(element) {
    this.element = element;
    this.context = window.SmartBundleCore.priceContext(element);
    const container = productRoot(element)?.querySelector(PRICE_CONTAINER);
    this.nativeCurrent = container ? currentPrice(container) : null;
    this.nativeOriginal = container ? originalPrice(container) : null;
    this.nativeCurrentText = this.nativeCurrent?.textContent;
    this.nativeOriginalText = this.nativeOriginal?.textContent;
    this.badge = discountBadge(element, this.nativeCurrent);
  }

  validContract(inputs) {
    return validContract(this.element, inputs, this.context);
  }

  renderOptions() {
    this.element.querySelectorAll("[data-option-price]").forEach((output) => {
      const input = output.closest("label")?.querySelector("[data-selector]");
      output.textContent = optionText(this.element, input, this.context);
    });
  }

  renderLine(component, input) {
    const line = lineTexts(this.element, component, input, this.context);
    component.querySelector("[data-line-price]").textContent = line.current;
    component.querySelector("[data-line-original]").textContent = line.original;
  }

  render(components, complete) {
    const resolved = totals(this.element, components, this.context, complete);
    this.renderNative(previewTotals(this.element, components, this.context));
    return resolved;
  }

  renderNative(resolved) {
    if (this.nativeCurrent && resolved?.current) this.nativeCurrent.textContent = resolved.current;
    if (!this.nativeOriginal) return;
    if (this.nativeOriginal.matches("[data-original-price]")) {
      this.nativeOriginal.textContent = resolved?.original || "";
      this.nativeOriginal.hidden = !resolved?.original;
    } else if (resolved?.original) this.nativeOriginal.textContent = resolved.original;
  }

  destroy() {
    this.badge?.remove();
    if (this.nativeCurrent && this.nativeCurrentText !== undefined) {
      this.nativeCurrent.textContent = this.nativeCurrentText;
    }
    if (this.nativeOriginal && this.nativeOriginalText !== undefined) {
      this.nativeOriginal.textContent = this.nativeOriginalText;
    }
  }
}

price.mount = (element) => new SmartBundlePriceController(element);
