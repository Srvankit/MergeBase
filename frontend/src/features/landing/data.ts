import { getSample, type Sample } from "@/features/preview/samples";
export type LandingData = { sample: Sample };
export async function landingData(): Promise<LandingData> {
  return { sample: await getSample() };
}
