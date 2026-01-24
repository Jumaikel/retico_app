/**
 * useCourtScheduleManagement Hook
 * Hook para manejar la gestión de horarios de una cancha
 */

import { useReducer, useCallback, useState, useEffect } from "react";
import { Alert } from "react-native";
import type { CourtSchedule } from "../types/courtSchedule";
import { fromYesNo } from "../utils/courtMappers";

/**
 * ScheduleState
 * Estado de los horarios
 */
export interface ScheduleState {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  active: boolean;
  id?: string;
}

/**
 * ScheduleErrors
 * Errores de validación de horarios
 */
export interface ScheduleErrors {
  startTime?: string;
  endTime?: string;
}

/**
 * Action types para el reducer
 */
type Action =
  | {
      type: "UPDATE_SCHEDULE";
      index: number;
      field: "dayOfWeek" | "startTime" | "endTime" | "active";
      value: any;
    }
  | { type: "LOAD_SCHEDULES"; schedules: ScheduleState[] }
  | { type: "RESET_ERRORS" }
  | { type: "SET_ERROR"; index: number; error: ScheduleErrors };

/**
 * Inicializa los 7 días de la semana con horarios por defecto
 */
function initializeWeekSchedules(
  existingSchedules?: CourtSchedule[],
): ScheduleState[] {
  const schedules: ScheduleState[] = [];

  for (let day = 1; day <= 7; day++) {
    const existing = existingSchedules?.find((s) => s.dayOfWeek === day);
    schedules.push({
      dayOfWeek: day,
      startTime: existing?.startTime || "08:00:00",
      endTime: existing?.endTime || "20:00:00",
      active: existing ? fromYesNo(existing.active) : false,
      id: existing?.id?.toString(),
    });
  }

  return schedules;
}

/**
 * Reducer para manejar el estado de horarios
 */
function scheduleReducer(
  state: { schedules: ScheduleState[]; errors: ScheduleErrors[] },
  action: Action,
): { schedules: ScheduleState[]; errors: ScheduleErrors[] } {
  switch (action.type) {
    case "UPDATE_SCHEDULE":
      return {
        ...state,
        schedules: state.schedules.map((s, i) =>
          i === action.index ? { ...s, [action.field]: action.value } : s,
        ),
      };
    case "LOAD_SCHEDULES":
      return {
        ...state,
        schedules: action.schedules,
      };
    case "RESET_ERRORS":
      return { ...state, errors: [] };
    case "SET_ERROR":
      const newErrors = [...state.errors];
      newErrors[action.index] = action.error;
      return { ...state, errors: newErrors };
    default:
      return state;
  }
}

/**
 * Valida los horarios
 */
function validateSchedules(schedules: ScheduleState[]): {
  isValid: boolean;
  errors: ScheduleErrors[];
} {
  const errors: ScheduleErrors[] = [];
  let isValid = true;

  schedules.forEach((schedule, index) => {
    const scheduleError: ScheduleErrors = {};

    if (schedule.active) {
      // Validar que startTime sea menor que endTime
      const start = schedule.startTime.split(":");
      const end = schedule.endTime.split(":");
      const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
      const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);

      if (startMinutes >= endMinutes) {
        scheduleError.startTime =
          "La hora de inicio debe ser menor a la de fin";
        scheduleError.endTime = "La hora de fin debe ser mayor a la de inicio";
        isValid = false;
      }
    }

    errors[index] = scheduleError;
  });

  return { isValid, errors };
}

/**
 * useCourtScheduleManagement
 * Hook principal para la gestión de horarios
 */
interface UseCourtScheduleManagementProps {
  courtId: number;
  initialSchedules?: CourtSchedule[];
  onSave?: (schedules: ScheduleState[]) => Promise<void>;
}

export function useCourtScheduleManagement({
  courtId,
  initialSchedules,
  onSave,
}: UseCourtScheduleManagementProps) {
  const [state, dispatch] = useReducer(scheduleReducer, {
    schedules: initializeWeekSchedules(initialSchedules),
    errors: [],
  });

  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Cargar horarios iniciales cuando cambian
  useEffect(() => {
    if (initialSchedules) {
      dispatch({
        type: "LOAD_SCHEDULES",
        schedules: initializeWeekSchedules(initialSchedules),
      });
      setHasChanges(false);
    }
  }, [initialSchedules]);

  /**
   * Actualizar un campo de un horario
   */
  const updateSchedule = useCallback(
    (
      index: number,
      field: "dayOfWeek" | "startTime" | "endTime" | "active",
      value: any,
    ) => {
      dispatch({ type: "UPDATE_SCHEDULE", index, field, value });
      setHasChanges(true);
    },
    [],
  );

  /**
   * Guardar los horarios
   */
  const saveSchedules = useCallback(async () => {
    // Validar horarios
    const { isValid, errors } = validateSchedules(state.schedules);

    if (!isValid) {
      Alert.alert(
        "Error de validación",
        "Por favor corrija los horarios antes de guardar",
      );
      errors.forEach((error, index) => {
        if (error.startTime || error.endTime) {
          dispatch({ type: "SET_ERROR", index, error });
        }
      });
      return false;
    }

    dispatch({ type: "RESET_ERRORS" });

    if (onSave) {
      try {
        setLoading(true);
        await onSave(state.schedules);
        setHasChanges(false);
        return true;
      } catch {
        Alert.alert("Error", "No se pudieron guardar los horarios");
        return false;
      } finally {
        setLoading(false);
      }
    }

    return true;
  }, [state.schedules, onSave]);

  /**
   * Descartar cambios
   */
  const discardChanges = useCallback(() => {
    if (initialSchedules) {
      dispatch({
        type: "LOAD_SCHEDULES",
        schedules: initializeWeekSchedules(initialSchedules),
      });
      setHasChanges(false);
    }
  }, [initialSchedules]);

  return {
    schedules: state.schedules,
    errors: state.errors,
    loading,
    hasChanges,
    updateSchedule,
    saveSchedules,
    discardChanges,
  };
}
