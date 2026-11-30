import { errorManager } from "../errors/error-manager.server";
import type { AdminClient } from "../shopify/admin-api.server";
import { adminRequest, assertNoUserErrors } from "../shopify/admin-api.server";

const VALIDATION_HANDLE = "smart-bundle-validation";

const VALIDATIONS_QUERY = `#graphql
  query SmartBundleValidations {
    validations(first: 50) { nodes { shopifyFunction { handle appKey } } }
  }
`;

const CREATE_VALIDATION = `#graphql
  mutation SmartBundleCreateValidation($validation: ValidationCreateInput!) {
    validationCreate(validation: $validation) {
      validation { id }
      userErrors { message }
    }
  }
`;

interface ValidationNode {
  shopifyFunction: { handle: string; appKey: string };
}

interface ValidationsQuery {
  validations: { nodes: ValidationNode[] };
}

interface ValidationMutation {
  validationCreate: { userErrors: Array<{ message: string }> };
}

export async function ensureCheckoutValidation(admin: AdminClient, domain: string): Promise<void> {
  try {
    const { validations } = await adminRequest<ValidationsQuery>(admin, VALIDATIONS_QUERY);
    if (validations.nodes.some(ownValidation)) return;
    const result = await adminRequest<ValidationMutation>(admin, CREATE_VALIDATION, {
      validation: { functionHandle: VALIDATION_HANDLE, title: "SmartBundle bundle check", enable: true },
    });
    assertNoUserErrors(result.validationCreate.userErrors, "Checkout validation setup failed");
  } catch (error) {
    await errorManager.report(error, {
      code: "CHECKOUT_VALIDATION_SETUP_FAILED", source: "server", severity: "warning",
      shopDomain: domain, context: { operation: "validationCreate" },
    });
  }
}

function ownValidation({ shopifyFunction }: ValidationNode): boolean {
  return shopifyFunction.handle === VALIDATION_HANDLE && shopifyFunction.appKey === process.env.SHOPIFY_API_KEY;
}
