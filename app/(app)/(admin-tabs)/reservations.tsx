import React from "react";
import { Header } from "@/components/layout/Header";
import { useRouter } from "expo-router";
import AdminBookingsScreen from "@/features/reservations/screens/AdminBookingsScreen";
import { Booking } from "@/features/reservations/types";

export default function AdminReservationsScreen() {
  const router = useRouter();
  // Mock data - En producción vendría del backend o store
  const mockBookings: Booking[] = [
    {
      id: "1",
      courtName: "Cancha Principal - Fútbol 11",
      sport: "Fútbol",
      status: "pending",
      date: "2026-01-25T00:00:00Z",
      time: "10:00 - 12:00",
      price: 25000,
      needsRival: true,
      userName: "Carlos Ramírez",
      userEmail: "carlos@example.com",
      userPhone: "8888-8888",
      rating: 4.5,
      totalBookings: 12,
    },
    {
      id: "2",
      courtName: "Cancha de Baloncesto",
      sport: "Baloncesto",
      status: "accepted",
      date: "2026-01-26T00:00:00Z",
      time: "14:00 - 16:00",
      price: 20000,
      userName: "María González",
      userEmail: "maria@example.com",
      rating: 5.0,
      totalBookings: 25,
    },
    {
      id: "3",
      courtName: "Cancha de Tenis ***REMOVED***1",
      sport: "Tenis",
      status: "completed",
      date: "2026-01-20T00:00:00Z",
      time: "08:00 - 09:30",
      price: 15000,
      userName: "José Pérez",
      userEmail: "jose@example.com",
      rating: 4.8,
      totalBookings: 8,
    },
  ];

  const handleOpenBooking = (booking: Booking) => {
    router.push(`/reservations/${booking.id}`);
  };

  const handleAccept = (id: string) => {
    console.log("Aceptar reserva:", id);
    // TODO: Implementar lógica de aceptación
  };

  const handleReject = (id: string) => {
    console.log("Rechazar reserva:", id);
    // TODO: Implementar lógica de rechazo
  };

  return (
    <>
      <Header title="Reservaciones" context="admin" />
      <AdminBookingsScreen
        bookings={mockBookings}
        onOpenBooking={handleOpenBooking}
        onAccept={handleAccept}
        onReject={handleReject}
      />
    </>
  );
}
