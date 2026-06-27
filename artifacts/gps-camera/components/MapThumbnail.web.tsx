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
      <MaterialIcons name="satellite" size={28} color="#555" />
      <Text style={styles.coords} allowFontScaling={false}>
        {latitude.toFixed(4)}
      </Text>
      <Text style={styles.coords} allowFontScaling={false}>
        {longitude.toFixed(4)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a2a1a",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  coords: {
    color: "#666",
    fontSize: 9,
    fontFamily: "monospace",
  },
});
