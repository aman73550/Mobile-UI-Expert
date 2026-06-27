import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const YELLOW = "#FFCC00";

export default function WebPlaceholder() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 67) }]}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <MaterialIcons name="camera" size={72} color={YELLOW} />
          <View style={styles.locationBadge}>
            <MaterialIcons name="location-on" size={24} color={YELLOW} />
          </View>
        </View>

        <Text style={styles.title}>GPS Map Camera</Text>
        <Text style={styles.subtitle}>Native Mobile App</Text>

        <View style={styles.divider} />

        <Text style={styles.body}>
          This app uses your device camera, GPS, and photo library.
          It runs on your phone via Expo Go.
        </Text>

        <View style={styles.stepsCard}>
          <Step number="1" text="Scan the QR code from the Replit URL bar" />
          <Step number="2" text="Open it with Expo Go on your phone" />
          <Step number="3" text="Grant camera & location permissions" />
          <Step number="4" text="Take geo-tagged photos with GPS overlay" />
        </View>

        <View style={styles.featureRow}>
          <Feature icon="satellite" label="Satellite Map" />
          <Feature icon="my-location" label="GPS Tag" />
          <Feature icon="photo-camera" label="HD Capture" />
          <Feature icon="save" label="Save to Roll" />
        </View>
      </View>
    </View>
  );
}

function Step({ number, text }: { number: string; text: string }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNum}>
        <Text style={styles.stepNumText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

function Feature({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.feature}>
      <MaterialIcons name={icon as any} size={22} color={YELLOW} />
      <Text style={styles.featureLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingBottom: 34,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 18,
  },
  iconWrap: {
    position: "relative",
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  locationBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: YELLOW,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  subtitle: {
    color: YELLOW,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginTop: -12,
  },
  divider: {
    width: 48,
    height: 2,
    backgroundColor: YELLOW,
    borderRadius: 1,
  },
  body: {
    color: "#A0A0A0",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  stepsCard: {
    width: "100%",
    backgroundColor: "rgba(25,25,25,0.9)",
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#222",
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: YELLOW,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumText: {
    color: "#000",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  stepText: {
    color: "#ccc",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 18,
  },
  featureRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  feature: {
    alignItems: "center",
    gap: 6,
  },
  featureLabel: {
    color: "#A0A0A0",
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
