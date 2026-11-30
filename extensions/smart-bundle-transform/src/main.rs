mod fixed;
mod input;
mod marker;
mod member;
mod membership;
mod merge;
mod money;
mod output;
mod pricing;
mod selection;
mod validation;

use serde_json::Value;
use std::io::{Read, Write};

fn main() {
    let mut source = String::new();
    std::io::stdin().read_to_string(&mut source).unwrap();
    let input = serde_json::from_str(&source).unwrap();
    let bytes = serde_json::to_vec(&cart_transform_run(&input)).unwrap();
    std::io::stdout().write_all(&bytes).unwrap();
}

fn cart_transform_run(input: &input::Input) -> output::Output {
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
type Json = Value;
