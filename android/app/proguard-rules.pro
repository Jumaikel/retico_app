***REMOVED*** Add project specific ProGuard rules here.
***REMOVED*** By default, the flags in this file are appended to flags specified
***REMOVED*** in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
***REMOVED*** You can edit the include path and order by changing the proguardFiles
***REMOVED*** directive in build.gradle.
***REMOVED***
***REMOVED*** For more details, see
***REMOVED***   http://developer.android.com/guide/developing/tools/proguard.html

***REMOVED*** =====================================================
***REMOVED*** REACT NATIVE
***REMOVED*** =====================================================
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.proguard.** { *; }

***REMOVED*** Hermes - JavaScript Engine
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.hermes.intl.** { *; }

***REMOVED*** React Native Bridge
-keepclassmembers,includedescriptorclasses class com.facebook.react.bridge.** { *; }
-keep,includedescriptorclasses class com.facebook.react.bridge.** { *; }

***REMOVED*** react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

***REMOVED*** =====================================================
***REMOVED*** EXPO
***REMOVED*** =====================================================
***REMOVED*** Expo modules
-keep class expo.modules.** { *; }
-keepclassmembers class expo.modules.** { *; }

***REMOVED*** Expo Crypto - DESACTIVADO, usando bcryptjs y crypto-js en su lugar
***REMOVED*** -keep class expo.modules.crypto.** { *; }
***REMOVED*** -keepclassmembers class expo.modules.crypto.** { *; }

***REMOVED*** Expo Constants
-keep class expo.modules.constants.** { *; }

***REMOVED*** Expo Device
-keep class expo.modules.device.** { *; }

***REMOVED*** Expo FileSystem
-keep class expo.modules.filesystem.** { *; }

***REMOVED*** Expo Notifications
-keep class expo.modules.notifications.** { *; }

***REMOVED*** Expo Location
-keep class expo.modules.location.** { *; }

***REMOVED*** Expo Image Picker
-keep class expo.modules.imagepicker.** { *; }

***REMOVED*** Expo Web Browser
-keep class expo.modules.webbrowser.** { *; }

***REMOVED*** =====================================================
***REMOVED*** JAVASCRIPT CRYPTO LIBRARIES
***REMOVED*** =====================================================
***REMOVED*** bcryptjs - Librería JavaScript pura para hashing
-keep class bcryptjs.** { *; }
-keepclassmembers class bcryptjs.** { *; }

***REMOVED*** crypto-js - Librería JavaScript para crypto operations
-keep class CryptoJS.** { *; }
-keepclassmembers class CryptoJS.** { *; }
-keepnames class * extends CryptoJS.**

***REMOVED*** =====================================================
***REMOVED*** SUPABASE
***REMOVED*** =====================================================
-keep class io.supabase.** { *; }
-keepclassmembers class io.supabase.** { *; }

***REMOVED*** =====================================================
***REMOVED*** GOOGLE SERVICES
***REMOVED*** =====================================================
***REMOVED*** Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

***REMOVED*** Google Mobile Ads
-keep class com.google.android.gms.ads.** { *; }
-keepclassmembers class com.google.android.gms.ads.** { *; }

***REMOVED*** Google Maps
-keep class com.google.android.gms.maps.** { *; }

***REMOVED*** =====================================================
***REMOVED*** GENERIC RULES
***REMOVED*** =====================================================
***REMOVED*** Keep native methods
-keepclassmembers class * {
    native <methods>;
}

***REMOVED*** Keep annotations
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions
-keepattributes InnerClasses
-keepattributes EnclosingMethod

***REMOVED*** Keep JavaScript interface for WebView
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

***REMOVED*** Keep Serializable classes
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

***REMOVED*** =====================================================
***REMOVED*** DEBUGGING
***REMOVED*** =====================================================
***REMOVED*** Keep source file names and line numbers for better stack traces
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

***REMOVED*** Add project specific keep options here:
