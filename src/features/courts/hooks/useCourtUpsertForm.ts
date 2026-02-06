/**
 * useCourtUpsertForm Hook
 * Hook para manejar el estado del formulario de creación/edición de canchas
 */

import { useReducer, useCallback, useMemo, useState } from "react";
import { Alert } from "react-native";
import { Court, CourtStatus } from "../types";
import type { CourtImage } from "../types/courtDetail";
import type { CourtSchedule } from "../types/courtSchedule";
import {
  toYesNo,
  fromYesNo,
  parseNumber,
  type CourtUpsertPayload,
} from "../utils/courtMappers";
import { PLACEHOLDER_IMAGES } from "../constants/courtConstants";
import { imagePickerService } from "../services/ImagePickerService";

/**
 * FormState
 * Estado completo del formulario
 */
export interface FormState {
  name: string;
  description: string;
  address: string;
  latitude: string;
  longitude: string;
  pricePerHour: string;
  sportId: number;
  countryCode: string;
  phone: string;
  active: boolean;
  visibleOnMap: boolean;
  blockReservations: boolean;
  status: CourtStatus;
  images: { uri: string; id?: string }[];
  schedules: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    active: boolean;
    id?: string;
  }[];
}

/**
 * FormErrors
 * Errores de validación del formulario
 */
export interface FormErrors {
  name?: string;
  address?: string;
  latitude?: string;
  longitude?: string;
  pricePerHour?: string;
  sportId?: string;
  phone?: string;
  schedules?: {
    startTime?: string;
    endTime?: string;
  }[];
}

/**
 * Action types para el reducer
 */
type Action =
  | { type: "SET_FIELD"; field: keyof FormState; value: any }
  | { type: "SET_ERROR"; field: keyof FormErrors; error: string | undefined }
  | { type: "RESET_ERRORS" }
  | { type: "ADD_IMAGE"; uri: string }
  | { type: "REMOVE_IMAGE"; index: number }
  | { type: "REPLACE_IMAGE"; index: number; uri: string }
  | { type: "ADD_SCHEDULE" }
  | {
      type: "UPDATE_SCHEDULE";
      index: number;
      field: "dayOfWeek" | "startTime" | "endTime" | "active";
      value: any;
    }
  | { type: "REMOVE_SCHEDULE"; index: number };

/**
 * Default schedule para nuevos horarios
 */
const DEFAULT_SCHEDULE = {
  dayOfWeek: 1,
  startTime: "08:00:00",
  endTime: "20:00:00",
  active: true,
};

/**
 * Inicializa los 7 días de la semana con horarios por defecto
 */
function initializeWeekSchedules(
  existingSchedules?: CourtSchedule[],
): FormState["schedules"] {
  const schedules: FormState["schedules"] = [];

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
 * Reducer para manejar el estado del formulario
 */
function formReducer(
  state: FormState & { errors: FormErrors },
  action: Action,
): FormState & { errors: FormErrors } {
  switch (action.type) {
    case "SET_FIELD":
      if (Object.is(state[action.field], action.value)) return state;
      return { ...state, [action.field]: action.value };
    case "SET_ERROR":
      return {
        ...state,
        errors: { ...state.errors, [action.field]: action.error },
      };
    case "RESET_ERRORS":
      return { ...state, errors: {} };
    case "ADD_IMAGE":
      return {
        ...state,
        images: [...state.images, { uri: action.uri }],
      };
    case "REMOVE_IMAGE":
      return {
        ...state,
        images: state.images.filter((_, i) => i !== action.index),
      };
    case "REPLACE_IMAGE":
      return {
        ...state,
        images: state.images.map((img, i) =>
          i === action.index ? { uri: action.uri, id: img.id } : img,
        ),
      };
    case "ADD_SCHEDULE":
      return {
        ...state,
        schedules: [...state.schedules, DEFAULT_SCHEDULE],
      };
    case "UPDATE_SCHEDULE":
      return {
        ...state,
        schedules: state.schedules.map((s, i) =>
          i === action.index ? { ...s, [action.field]: action.value } : s,
        ),
      };
    case "REMOVE_SCHEDULE":
      return {
        ...state,
        schedules: state.schedules.filter((_, i) => i !== action.index),
      };
    default:
      return state;
  }
}

/**
 * buildInitialState
 * Construye el estado inicial del formulario a partir de un Court existente o valores por defecto
 */
function buildInitialState(
  court?: Court,
  images?: CourtImage[],
  schedules?: CourtSchedule[],
): FormState & { errors: FormErrors } {
  if (!court) {
    return {
      name: "",
      description: "",
      address: "",
      latitude: "",
      longitude: "",
      pricePerHour: "",
      sportId: 1,
      countryCode: "+506",
      phone: "",
      active: true,
      visibleOnMap: true,
      blockReservations: false,
      status: CourtStatus.ACTIVE,
      images: [],
      schedules: initializeWeekSchedules(),
      errors: {},
    };
  }

  return {
    name: court.name,
    description: court.description || "",
    address: court.address,
    latitude: court.latitude?.toString() || "",
    longitude: court.longitude?.toString() || "",
    pricePerHour: court.pricePerHour?.toString() || "",
    sportId: court.sportId,
    countryCode: court.countryCode || "+506",
    phone: court.phone,
    active: fromYesNo(court.active),
    visibleOnMap: fromYesNo(court.visibleOnMap),
    blockReservations: fromYesNo(court.blockReservations),
    status: court.status || CourtStatus.ACTIVE,
    images: (images || []).map((img) => ({
      uri: img.url,
      id: img.id.toString(),
    })),
    schedules: initializeWeekSchedules(schedules),
    errors: {},
  };
}

/**
 * useCourtUpsertForm
 * Hook principal para el formulario de canchas
 */
interface UseCourtUpsertFormProps {
  court?: Court;
  images?: CourtImage[];
  schedules?: CourtSchedule[];
}

export function useCourtUpsertForm({
  court,
  images,
  schedules,
}: UseCourtUpsertFormProps = {}) {
  const [state, dispatch] = useReducer(
    formReducer,
    buildInitialState(court, images, schedules),
  );

  const [uploadingImage, setUploadingImage] = useState(false);

  const setField = useCallback((field: keyof FormState, value: any) => {
    dispatch({ type: "SET_FIELD", field, value });
  }, []);

  const setError = useCallback((field: keyof FormErrors, error?: string) => {
    dispatch({ type: "SET_ERROR", field, error });
  }, []);

  const resetErrors = useCallback(() => {
    dispatch({ type: "RESET_ERRORS" });
  }, []);

  const addPlaceholderImage = useCallback(() => {
    const randomUri =
      PLACEHOLDER_IMAGES[Math.floor(Math.random() * PLACEHOLDER_IMAGES.length)];
    dispatch({ type: "ADD_IMAGE", uri: randomUri });
  }, []);

  /**
   * Seleccionar imagen real de la galería
   */
  const pickImageFromGallery = useCallback(async () => {
    try {
      setUploadingImage(true);
      const pickedImage = await imagePickerService.pickFromGallery();

      if (!pickedImage) {
        return; // Usuario canceló
      }

      const imageNumber = state.images.length + 1;

      // Si es edición (tiene courtId), subir directamente
      if (court?.id) {
        const uploadedImage = await imagePickerService.uploadImage(
          pickedImage,
          court.id.toString(),
          imageNumber,
        );
        dispatch({ type: "ADD_IMAGE", uri: uploadedImage.url });
      } else {
        // Si es creación, solo guardar el URI local (no subir aún)
        console.log(
          "📱 [FORM] Guardando imagen local para subir después:",
          pickedImage.uri,
        );
        dispatch({ type: "ADD_IMAGE", uri: pickedImage.uri });
      }
    } catch (error: any) {
      console.error("Error picking image:", error);
      Alert.alert("Error", error.message || "No se pudo seleccionar la imagen");
    } finally {
      setUploadingImage(false);
    }
  }, [court?.id, state.images.length]);

  /**
   * Tomar foto con la cámara
   */
  const takePhotoWithCamera = useCallback(async () => {
    try {
      setUploadingImage(true);
      const photo = await imagePickerService.takePhoto();

      if (!photo) {
        return; // Usuario canceló
      }

      const imageNumber = state.images.length + 1;

      // Si es edición (tiene courtId), subir directamente
      if (court?.id) {
        const uploadedImage = await imagePickerService.uploadImage(
          photo,
          court.id.toString(),
          imageNumber,
        );
        dispatch({ type: "ADD_IMAGE", uri: uploadedImage.url });
      } else {
        // Si es creación, solo guardar el URI local (no subir aún)
        console.log(
          "📱 [FORM] Guardando foto local para subir después:",
          photo.uri,
        );
        dispatch({ type: "ADD_IMAGE", uri: photo.uri });
      }
    } catch (error: any) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", error.message || "No se pudo tomar la foto");
    } finally {
      setUploadingImage(false);
    }
  }, [court?.id, state.images.length]);

  const removeImage = useCallback((index: number) => {
    dispatch({ type: "REMOVE_IMAGE", index });
  }, []);

  /**
   * Cambiar una imagen existente
   */
  const changeImage = useCallback(
    async (index: number) => {
      try {
        setUploadingImage(true);
        const pickedImage = await imagePickerService.pickFromGallery();

        if (!pickedImage) {
          return; // Usuario canceló
        }

        const imageNumber = index + 1;

        // Si es edición (tiene courtId), subir directamente
        if (court?.id) {
          const uploadedImage = await imagePickerService.uploadImage(
            pickedImage,
            court.id.toString(),
            imageNumber,
          );
          // Reemplazar la imagen en el índice específico
          dispatch({ type: "REPLACE_IMAGE", index, uri: uploadedImage.url });
        } else {
          // Si es creación, solo guardar el URI local
          console.log("📱 [FORM] Reemplazando imagen local:", pickedImage.uri);
          dispatch({ type: "REPLACE_IMAGE", index, uri: pickedImage.uri });
        }
      } catch (error: any) {
        console.error("Error changing image:", error);
        Alert.alert("Error", error.message || "No se pudo cambiar la imagen");
      } finally {
        setUploadingImage(false);
      }
    },
    [court?.id],
  );

  const addSchedule = useCallback(() => {
    dispatch({ type: "ADD_SCHEDULE" });
  }, []);

  type ScheduleField = "active" | "dayOfWeek" | "startTime" | "endTime";

  const updateSchedule = useCallback(
    (index: number, field: ScheduleField, value: any) => {
      dispatch({ type: "UPDATE_SCHEDULE", index, field, value });
    },
    [],
  );

  const removeSchedule = useCallback((index: number) => {
    dispatch({ type: "REMOVE_SCHEDULE", index });
  }, []);

  /**
   * validate
   * Valida todos los campos del formulario
   */
  const validate = useCallback((): boolean => {
    resetErrors();
    let isValid = true;

    const setErr = (field: keyof FormErrors, msg: string) => {
      setError(field, msg);
      isValid = false;
    };

    // Validar campos requeridos
    if (!state.name.trim()) {
      setErr("name", "El nombre es requerido");
    }
    if (!state.address.trim()) {
      setErr("address", "La dirección es requerida");
    }
    if (!state.phone.trim()) {
      setErr("phone", "El teléfono es requerido");
    }

    // Validar números
    const lat = parseNumber(state.latitude);
    if (state.latitude && lat === null) {
      setErr("latitude", "Latitud inválida");
    }
    const lng = parseNumber(state.longitude);
    if (state.longitude && lng === null) {
      setErr("longitude", "Longitud inválida");
    }
    const price = parseNumber(state.pricePerHour);
    if (!state.pricePerHour.trim()) {
      setErr("pricePerHour", "El precio es requerido");
    } else if (price === null) {
      setErr("pricePerHour", "Precio inválido");
    }

    if (!state.sportId) {
      setErr("sportId", "Debe seleccionar un deporte");
    }

    // Validar horarios
    state.schedules.forEach((schedule, index) => {
      if (schedule.startTime >= schedule.endTime) {
        const scheduleErrors = state.errors.schedules || [];
        scheduleErrors[index] = {
          ...scheduleErrors[index],
          startTime: "Hora inicio debe ser menor a hora fin",
        };
        setError("schedules", scheduleErrors as any);
        isValid = false;
      }
    });

    return isValid;
  }, [state, setError, resetErrors]);

  /**
   * buildPayload
   * Construye el payload para enviar al backend
   */
  const buildPayload = useCallback((): CourtUpsertPayload | null => {
    if (!validate()) {
      return null;
    }

    const lat = parseNumber(state.latitude);
    const lng = parseNumber(state.longitude);
    const price = parseNumber(state.pricePerHour);

    if (price === null) return null;

    const courtPayload: any = {
      name: state.name,
      description: state.description || null,
      address: state.address,
      latitude: lat,
      longitude: lng,
      pricePerHour: price,
      sportId: state.sportId,
      countryCode: state.countryCode,
      phone: state.phone,
      active: toYesNo(state.active),
      visibleOnMap: toYesNo(state.visibleOnMap),
      blockReservations: toYesNo(state.blockReservations),
      status: state.status,
    };

    if (court?.id) {
      courtPayload.id = court.id;
      courtPayload.reputation = court.reputation;
      courtPayload.verified = court.verified;
    }

    const imagesPayload = state.images.map((img) => {
      const imageObj: any = { url: img.uri };
      if (img.id) imageObj.id = img.id;
      return imageObj;
    });

    const schedulesPayload = state.schedules.map((s) => {
      const scheduleObj: any = {
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        active: toYesNo(s.active),
        courtId: court?.id || "",
      };
      if (s.id) scheduleObj.id = s.id;
      return scheduleObj;
    });

    return {
      court: courtPayload,
      images: imagesPayload,
      schedules: schedulesPayload,
    };
  }, [state, court, validate]);

  const canAddImages = useMemo(() => state.images.length < 6, [state.images]);

  return {
    state: {
      name: state.name,
      description: state.description,
      address: state.address,
      latitude: state.latitude,
      longitude: state.longitude,
      pricePerHour: state.pricePerHour,
      sportId: state.sportId,
      countryCode: state.countryCode,
      phone: state.phone,
      active: state.active,
      visibleOnMap: state.visibleOnMap,
      blockReservations: state.blockReservations,
      status: state.status,
      images: state.images,
      schedules: state.schedules,
    },
    errors: state.errors,
    setField,
    addPlaceholderImage,
    pickImageFromGallery,
    takePhotoWithCamera,
    removeImage,
    changeImage,
    addSchedule,
    updateSchedule,
    removeSchedule,
    validate,
    buildPayload,
    canAddImages,
    uploadingImage,
  };
}
