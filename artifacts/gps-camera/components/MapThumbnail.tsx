import React from "react";
import { StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";

interface Props {
  latitude: number;
  longitude: number;
}

export default function MapThumbnail({ latitude, longitude }: Props) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      mapType="satellite"
      region={{
        latitude,
        longitude,
        latitudeDelta: 0.003,
        longitudeDelta: 0.003,
      }}
      scrollEnabled={false}
      zoomEnabled={false}
      rotateEnabled={false}
      pitchEnabled={false}
      showsUserLocation={false}
      showsPointsOfInterest={false}
      showsBuildings={false}
      showsCompass={false}
      showsScale={false}
      showsTraffic={false}
    >
      <Marker
        coordinate={{ latitude, longitude }}
        anchor={{ x: 0.5, y: 1 }}
      />
    </MapView>
  );
}
