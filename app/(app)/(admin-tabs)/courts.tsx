import { Header } from "@/components/layout/Header";
import AdminCourtsScreen from "@/features/courts/screens/AdminCourtsScreen";

export default function CourtsScreen() {
  return (
    <>
      <Header title="Canchas" context="admin" />
      <AdminCourtsScreen />
    </>
  );
}
