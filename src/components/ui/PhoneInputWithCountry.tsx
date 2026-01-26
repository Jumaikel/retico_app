import React, { useEffect, useMemo, useRef, useState } from "react";
import { Text, TextInput, View, Pressable, StyleSheet } from "react-native";
import CountryPicker, {
  Country,
  CountryCode,
} from "react-native-country-picker-modal";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { colors, spacing, typography } from "@/styles/theme";

interface PhoneInputWithCountryProps {
  value: string;
  onChangeText: (value: string) => void;

  defaultCountry?: CountryCode;

  defaultCallingCode?: string;

  onChangeCallingCode: (callingCode: string) => void;

  onChangeCountryCode?: (countryCode: CountryCode) => void;

  label?: string;
  error?: string;
}

export function PhoneInputWithCountry({
  value,
  onChangeText,
  defaultCountry = "CR",
  defaultCallingCode = "506",
  onChangeCallingCode,
  onChangeCountryCode,
  label = "Teléfono",
  error,
}: PhoneInputWithCountryProps) {
  const [countryCode, setCountryCode] = useState<CountryCode>(defaultCountry);
  const [callingCode, setCallingCode] = useState<string>(defaultCallingCode);
  const [open, setOpen] = useState(false);

  const onChangeCallingCodeRef = useRef(onChangeCallingCode);
  const onChangeCountryCodeRef = useRef(onChangeCountryCode);

  useEffect(() => {
    onChangeCallingCodeRef.current = onChangeCallingCode;
  }, [onChangeCallingCode]);

  useEffect(() => {
    onChangeCountryCodeRef.current = onChangeCountryCode;
  }, [onChangeCountryCode]);

  useEffect(() => {
    onChangeCallingCodeRef.current(defaultCallingCode);
    onChangeCountryCodeRef.current?.(defaultCountry);
  }, [defaultCallingCode, defaultCountry]);
  useEffect(() => {
    setCountryCode(defaultCountry);
  }, [defaultCountry]);

  useEffect(() => {
    setCallingCode(defaultCallingCode);
  }, [defaultCallingCode]);

  const e164 = useMemo(() => {
    const digits = (value || "").replace(/\D/g, "");
    return `+${callingCode}${digits}`;
  }, [value, callingCode]);

  const isValid = useMemo(() => {
    const phone = parsePhoneNumberFromString(e164);
    return phone?.isValid() ?? false;
  }, [e164]);

  const onSelect = (c: Country) => {
    const nextCountryCode = c.cca2;
    const nextCallingCode = c.callingCode?.[0] ?? "";

    setCountryCode(nextCountryCode);
    setCallingCode(nextCallingCode);
    setOpen(false);
    onChangeCallingCode(nextCallingCode);
    onChangeCountryCode?.(nextCountryCode);
  };

  const handleChangeText = (text: string) => {
    const digits = text.replace(/\D/g, "");
    onChangeText(digits);
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        <Pressable onPress={() => setOpen(true)} style={styles.countrySelector}>
          <CountryPicker
            countryCode={countryCode}
            withFilter
            withCallingCode
            withFlag
            withEmoji
            withCloseButton
            visible={open}
            onClose={() => setOpen(false)}
            onSelect={onSelect}
          />
          <Text style={styles.callingCode}>+{callingCode}</Text>
        </Pressable>

        <TextInput
          value={value}
          onChangeText={handleChangeText}
          keyboardType="phone-pad"
          placeholder="8888 8888"
          style={styles.input}
          placeholderTextColor={colors.light.text.tertiary}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.e164Text}>E.164: {e164}</Text>
        <Text style={[styles.validationText, isValid && styles.validText]}>
          {isValid ? "Válido" : "Inválido"}
        </Text>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  label: {
    ...typography.variants.label,
    color: colors.light.text.primary,
    marginBottom: spacing[2],
    fontWeight: "600",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light.surface.primary,
    borderWidth: 1,
    borderColor: colors.light.border.light,
    borderRadius: spacing.radius.md,
    paddingHorizontal: spacing[3],
    height: 48,
  },
  inputWrapperError: {
    borderColor: colors.semantic.error.main,
  },
  countrySelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingRight: spacing[3],
    borderRightWidth: 1,
    borderRightColor: colors.light.border.light,
  },
  callingCode: {
    ...typography.variants.body,
    color: colors.light.text.primary,
    fontWeight: "600",
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing[3],
    ...typography.variants.body,
    color: colors.light.text.primary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing[2],
  },
  e164Text: {
    ...typography.variants.caption,
    color: colors.light.text.tertiary,
  },
  validationText: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
  },
  validText: {
    color: colors.semantic.success.main,
  },
  error: {
    ...typography.variants.caption,
    color: colors.semantic.error.main,
    marginTop: spacing[1],
  },
});
