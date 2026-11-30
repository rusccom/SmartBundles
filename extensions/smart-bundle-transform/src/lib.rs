mod fixed;
pub mod input;
mod marker;
mod member;
mod membership;
mod merge;
mod money;
pub mod output;
mod pricing;
pub mod sellable;
mod selection;
mod validation;

pub fn cart_transform_run(input: &input::Input) -> output::Output {
    let lines = &input.cart.lines;
    let mut operations = merge::operations(lines);
    operations.extend(lines.iter().filter_map(|line| fixed::operation(line).unwrap_or_else(skip)));
    output::Output { operations }
}

fn skip<T>(reason: &'static str) -> Option<T> {
    eprintln!("Skipped bundle: {reason}");
    None
}

type BundleResult<T> = std::result::Result<T, &'static str>;
type Json = serde_json::Value;
