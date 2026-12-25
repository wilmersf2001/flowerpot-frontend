import { getActivePromotions } from "@/features/plans";
import { SeasonalGift } from "./seasonal-gift";

/**
 * Obtiene la promoción más próxima a vencer (la misma que el banner de planes)
 * y se la pasa al regalo, que decide en el navegador si hoy toca mostrarse.
 */
export async function SeasonalGiftSlot() {
  const [promotion] = await getActivePromotions();
  return <SeasonalGift promotion={promotion ?? null} />;
}
