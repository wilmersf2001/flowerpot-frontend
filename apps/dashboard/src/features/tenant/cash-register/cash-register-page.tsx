"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/tabs";
import { CurrentCashRegisterSection } from "./components/current-cash-register-section";
import { DigitalMovementsSection } from "./components/digital-movements-section";
import { CashRegisterHistorySection } from "./components/cash-register-history-section";

/**
 * Pantalla de caja: "Efectivo" (la caja de hoy), "Digital" (lo de la sede por
 * fecha, sin depender de la caja) e "Historial de cajas".
 */
export function CashRegisterPage() {
  return (
    <Tabs defaultValue="current" className="flex flex-col gap-6">
      <TabsList className="w-fit">
        <TabsTrigger value="current">Efectivo (caja)</TabsTrigger>
        <TabsTrigger value="digital">Digital</TabsTrigger>
        <TabsTrigger value="history">Historial de cajas</TabsTrigger>
      </TabsList>
      <TabsContent value="current">
        <CurrentCashRegisterSection />
      </TabsContent>
      <TabsContent value="digital">
        <DigitalMovementsSection />
      </TabsContent>
      <TabsContent value="history">
        <CashRegisterHistorySection />
      </TabsContent>
    </Tabs>
  );
}
