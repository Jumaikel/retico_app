# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# =====================================================
# REACT NATIVE
# =====================================================
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.proguard.** { *; }

# Hermes - JavaScript Engine
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.hermes.intl.** { *; }

# React Native Bridge
-keepclassmembers,includedescriptorclasses class com.facebook.react.bridge.** { *; }
-keep,includedescriptorclasses class com.facebook.react.bridge.** { *; }

# react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# =====================================================
# EXPO
# =====================================================
# Expo modules
-keep class expo.modules.** { *; }
-keepclassmembers class expo.modules.** { *; }

# Expo Constants
-keep class expo.modules.constants.** { *; }

# Expo Device
-keep class expo.modules.device.** { *; }

# Expo FileSystem
-keep class expo.modules.filesystem.** { *; }

# Expo Notifications
-keep class expo.modules.notifications.** { *; }

# Expo Location
-keep class expo.modules.location.** { *; }

# Expo Image Picker
-keep class expo.modules.imagepicker.** { *; }

# Expo Web Browser
-keep class expo.modules.webbrowser.** { *; }

# =====================================================
# SUPABASE
# =====================================================
-keep class io.supabase.** { *; }
-keepclassmembers class io.supabase.** { *; }

# =====================================================
# GOOGLE SERVICES
# =====================================================
# Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# Google Mobile Ads
-keep class com.google.android.gms.ads.** { *; }
-keepclassmembers class com.google.android.gms.ads.** { *; }

# Google Maps
-keep class com.google.android.gms.maps.** { *; }

# =====================================================
# GENERIC RULES
# =====================================================
# Keep native methods
-keepclassmembers class * {
    native <methods>;
}

# Keep annotations
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# Keep JavaScript interface for WebView
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep Serializable classes
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# =====================================================
# DEBUGGING
# =====================================================
# Keep source file names and line numbers for better stack traces
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Add project specific keep options here:
