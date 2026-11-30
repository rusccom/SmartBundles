use serde_json::json;
use smart_bundle_transform::{input::cart::Cart, sellable::sellable};
use std::io::{Read, Write};

const MESSAGE: &str = "A bundle in your cart has changed. Remove it from your cart and add it again.";
const CHECKOUT_STEPS: [&str; 2] = ["CHECKOUT_INTERACTION", "CHECKOUT_COMPLETION"];

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct Input { cart: Cart, buyer_journey: BuyerJourney }

#[derive(serde::Deserialize)]
struct BuyerJourney { step: Option<String> }

fn main() {
    let mut source = String::new();
    std::io::stdin().read_to_string(&mut source).unwrap();
    let input: Input = serde_json::from_str(&source).unwrap();
    let errors: Vec<_> = blocked(&input).then(|| json!({ "message": MESSAGE, "target": "$.cart" })).into_iter().collect();
    let output = json!({ "operations": [{ "validationAdd": { "errors": errors } }] });
    std::io::stdout().write_all(&serde_json::to_vec(&output).unwrap()).unwrap();
}

fn blocked(input: &Input) -> bool {
    let checkout = input.buyer_journey.step.as_deref().is_some_and(|step| CHECKOUT_STEPS.contains(&step));
    checkout && !input.cart.lines.iter().all(sellable)
}
