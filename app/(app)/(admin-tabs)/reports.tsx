import { Header } from "@/components/layout/Header";
import { AdminReportsScreen } from "@/features/reports";

export default function ReportsScreen() {
  return (
    <>
      <Header title="Reportes" context="admin" />
      <AdminReportsScreen />
    </>
  );
}
