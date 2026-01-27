/**
 * GoogleSignInButton Component
 * Botón para iniciar sesión con Google siguiendo las directrices de diseño de Google
 * https://developers.google.com/identity/branding-guidelines
 */

import React from "react";
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import Svg, { Path } from "react-native-svg";

interface GoogleSignInButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  text?: string;
}

// Componente del logo de Google
const GoogleLogo = () => (
  <Svg width={20} height={20} viewBox="0 0 48 48">
    <Path
      fill="***REMOVED***EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <Path
      fill="***REMOVED***4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <Path
      fill="***REMOVED***FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <Path
      fill="***REMOVED***34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <Path fill="none" d="M0 0h48v48H0z" />
  </Svg>
);

export function GoogleSignInButton({
  onPress,
  disabled = false,
  loading = false,
  style,
  text = "Continuar con Google",
}: GoogleSignInButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[styles.button, isDisabled && styles.buttonDisabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {/* Overlay para estados hover/press */}
      <View style={styles.stateLayer} />

      {/* Contenido del botón */}
      <View style={styles.contentWrapper}>
        {/* Icono de Google */}
        <View style={styles.iconContainer}>
          {loading ? (
            <ActivityIndicator size="small" color="***REMOVED***1f1f1f" />
          ) : (
            <GoogleLogo />
          )}
        </View>

        {/* Texto */}
        <Text
          style={[styles.text, isDisabled && styles.textDisabled]}
          numberOfLines={1}
        >
          {text}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "***REMOVED***FFFFFF",
    borderWidth: 1,
    borderColor: "***REMOVED***747775",
    borderRadius: 20,
    height: 40,
    paddingHorizontal: 12,
    position: "relative",
    overflow: "hidden",
    // Sombra para hover (siempre visible en móvil)
    shadowColor: "rgba(60, 64, 67, 0.3)",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
  buttonDisabled: {
    backgroundColor: "rgba(255, 255, 255, 0.38)",
    borderColor: "rgba(31, 31, 31, 0.12)",
    shadowOpacity: 0,
    elevation: 0,
  },
  stateLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
  },
  contentWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    width: "100%",
  },
  iconContainer: {
    width: 20,
    height: 20,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontFamily: "Roboto",
    fontSize: 14,
    fontWeight: "500",
    color: "***REMOVED***1f1f1f",
    letterSpacing: 0.25,
    textAlign: "center",
    flexShrink: 1,
  },
  textDisabled: {
    opacity: 0.38,
  },
});

export default GoogleSignInButton;
