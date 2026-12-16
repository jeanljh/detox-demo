import * as allure from 'allure-js-commons';

export async function step<T>(name: string, body: () => Promise<T>): Promise<T> {
  return allure.step(name, () => body());
}

export async function feature(name: string): Promise<void> {
  await allure.feature(name);
}

export async function attachFile(name: string, path: string, contentType: string): Promise<void> {
  await allure.attachmentPath(name, path, contentType);
}

export async function attachText(name: string, content: string, contentType: string): Promise<void> {
  await allure.attachment(name, content, contentType);
}
