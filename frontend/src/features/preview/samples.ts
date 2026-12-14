import { example } from "@/mocks/preview";
export type Sample = typeof example;
export interface SampleProvider {
  read(): Promise<Sample>;
}
const mock: SampleProvider = {
  async read() {
    return example;
  },
};
export function getSample(provider: SampleProvider = mock) {
  return provider.read();
}
