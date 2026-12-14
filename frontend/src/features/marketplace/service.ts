import type { MarketplaceService } from "@/services/contracts/marketplace";
import { mockMarketplace } from "@/services/providers/mock-marketplace";
export const marketplace: MarketplaceService = mockMarketplace;
