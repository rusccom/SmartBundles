use crate::{fixed, input::line::Line, validation::{attribute, exact_keys}, Json};

pub fn sellable(line: &Line) -> bool {
    let Some(field) = &line.merchandise.product.bundle_runtime else { return true; };
    matches!(fixed::operation(line), Ok(Some(_))) || merged(line, &field.json_value)
}

fn merged(line: &Line, runtime: &Json) -> bool {
    let Ok(marker) = attribute(line) else { return false; };
    exact_keys(&marker, &["b", "g"]) && marker["b"] == runtime["b"] && runtime["en"] == 1 && runtime["m"] == 1
}
