import { serve } from "./deployment.mjs";
serve().catch(() => {
  console.error("MergeBase deployment startup rejected");
  process.exit(1);
});
