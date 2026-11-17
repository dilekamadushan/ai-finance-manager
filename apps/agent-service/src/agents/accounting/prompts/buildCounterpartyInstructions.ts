/** Finds who a description is about; a correction is then saved under that name in the user's profile. */
export const buildCounterpartyInstructions =
  () => `You read one transaction description from a small business's records and name who it is about: the customer, supplier or payee, as written.

Examples:
- "Invoice 42 from Nordlys AB, March consulting" → "Nordlys AB"
- "Figma subscription" → "Figma"
- "Office rent for December" → "Office rent"

When it names nobody, give what it was for in two or three words, as in the last example. Never add words that aren't in the description.`;
