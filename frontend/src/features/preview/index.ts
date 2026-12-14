import { mockPreview } from "@/services/providers/mock-preview";
import type { PreviewService } from "@/services/contracts/preview";
export function getPreview(service: PreviewService = mockPreview) {
  return service.getMilestone();
}
