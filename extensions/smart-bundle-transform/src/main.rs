use std::io::{Read, Write};

fn main() {
    let mut source = String::new();
    std::io::stdin().read_to_string(&mut source).unwrap();
    let input = serde_json::from_str(&source).unwrap();
    let output = smart_bundle_transform::cart_transform_run(&input);
    std::io::stdout().write_all(&serde_json::to_vec(&output).unwrap()).unwrap();
}
