import { milestone } from "@/mocks/preview";
import type { PreviewService } from "@/services/contracts/preview";
export const mockPreview: PreviewService = {
  async getMilestone() {
    return milestone;
  },
};
