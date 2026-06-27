import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

interface Props {
  latitude: number;
  longitude: number;
}

export default function MapThumbnail({ latitude, longitude }: Props) {
  return (
    <View style={styles.container}>
      <MaterialIcons name="location-pin" size={28} color="#FFCC00" />
      <Text style={styles.lat} numberOfLines={1} allowFontScaling={false}>
        {latitude.toFixed(5)}°
      </Text>
      <Text style={styles.lng} numberOfLines={1} allowFontScaling={false}>
        {longitude.toFixed(5)}°
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    padding: 4,
  },
  lat: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
  },
  lng: {
    color: "#aaa",
    fontSize: 9,
    fontWeight: "400",
    textAlign: "center",
  },
});
