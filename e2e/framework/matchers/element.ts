import { by, element } from 'detox';

type Attrs = { text?: string; label?: string; enabled?: boolean; visible?: boolean };

export async function attributesOf(testID: string): Promise<Attrs> {
  const attrs = (await element(by.id(testID)).getAttributes()) as Attrs | { elements: Attrs[] };
  return 'elements' in attrs ? attrs.elements[0] : attrs;
}

export async function textOf(testID: string): Promise<string> {
  const { text, label } = await attributesOf(testID);
  return text ?? label ?? '';
}

export async function priceCentsOf(testID: string): Promise<number> {
  const match = /\$(\d+)\.(\d{2})/.exec(await textOf(testID));
  if (!match) {
    throw new Error(`No price found in element "${testID}"`);
  }
  return Number(match[1]) * 100 + Number(match[2]);
}
