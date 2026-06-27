import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  AppState,
  Dimensions,
  ScrollView,
  Image,
  Alert,
  Linking,
} from "react-native";
import { CameraView, useCameraPermissions, CameraType } from "expo-camera";
import * as Location from "expo-location";
import * as MediaLibrary from "expo-media-library";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import MapThumbnail from "@/components/MapThumbnail";
import {
  Ionicons,
  MaterialIcons,
  Feather,
  MaterialCommunityIcons,
  FontAwesome5,
} from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const YELLOW = "#FFCC00";
const DARK_CARD = "rgba(25,25,25,0.85)";
const TEXT_SECONDARY = "#A0A0A0";

type Mode = "LOCATION SHARE" | "PHOTO" | "VIDEO" | "REPORTING";
const MODES: Mode[] = ["LOCATION SHARE", "PHOTO", "VIDEO", "REPORTING"];

interface GpsData {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  address: string;
  plusCode: string;
}

function formatTimestamp(date: Date): string {
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const day = days[date.getDay()];
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;

  const offsetMins = -date.getTimezoneOffset();
  const offsetSign = offsetMins >= 0 ? "+" : "-";
  const absOffset = Math.abs(offsetMins);
  const offsetHH = String(Math.floor(absOffset / 60)).padStart(2, "0");
  const offsetMM = String(absOffset % 60).padStart(2, "0");

  return `${day}, ${dd}/${mm}/${yyyy} ${hour12}:${minutes} ${ampm} GMT ${offsetSign}${offsetHH}:${offsetMM}`;
}

function PermissionScreen({
  title,
  message,
  onRequest,
  canAskAgain,
}: {
  title: string;
  message: string;
  onRequest: () => void;
  canAskAgain: boolean;
}) {
  return (
    <View style={styles.permissionScreen}>
      <MaterialIcons name="camera" size={72} color={YELLOW} />
      <Text style={styles.permissionTitle}>{title}</Text>
      <Text style={styles.permissionMessage}>{message}</Text>
      {canAskAgain ? (
        <TouchableOpacity style={styles.permissionBtn} onPress={onRequest}>
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.permissionBtn}
          onPress={() => {
            if (Platform.OS !== "web") {
              try {
                Linking.openSettings();
              } catch {}
            }
          }}
        >
          <Text style={styles.permissionBtnText}>Open Settings</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const viewShotRef = useRef<View>(null);

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, requestLocationPermission] =
    Location.useForegroundPermissions();
  const [mediaPermission, requestMediaPermission] =
    MediaLibrary.usePermissions();

  const [gpsData, setGpsData] = useState<GpsData | null>(null);
  const [gpsLoading, setGpsLoading] = useState(true);
  const [timestamp, setTimestamp] = useState(new Date());
  const [activeMode, setActiveMode] = useState<Mode>("PHOTO");
  const [zoom, setZoom] = useState<number>(0);
  const [zoomLabel, setZoomLabel] = useState<"0.6x" | "1x" | "2x">("1x");
  const [facing, setFacing] = useState<CameraType>("back");
  const [lastPhoto, setLastPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      appStateRef.current = nextState;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isCapturing) {
        setTimestamp(new Date());
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isCapturing]);

  const fetchLocation = useCallback(async () => {
    try {
      setGpsLoading(true);
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = loc.coords;

      let address = "";
      let city = "";
      let state = "";
      let country = "";
      let postalCode = "";
      let plusCode = "";

      try {
        const [geo] = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        if (geo) {
          city = geo.city ?? geo.subregion ?? "";
          state = geo.region ?? "";
          country = geo.country ?? "";
          postalCode = geo.postalCode ?? "";
          address = [
            geo.streetNumber,
            geo.street,
            geo.city ?? geo.subregion,
            geo.region,
            postalCode,
            geo.country,
          ]
            .filter(Boolean)
            .join(", ");
        }
      } catch {}

      setGpsData({
        latitude,
        longitude,
        city,
        state,
        country,
        postalCode,
        address: address || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
        plusCode,
      });
    } catch {
      setGpsData(null);
    } finally {
      setGpsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (locationPermission?.granted) {
      fetchLocation();
    }
  }, [locationPermission?.granted, fetchLocation]);

  const handleZoom = (label: "0.6x" | "1x" | "2x") => {
    setZoomLabel(label);
    if (label === "0.6x") setZoom(0);
    else if (label === "1x") setZoom(0);
    else setZoom(0.5);
  };

  const capturePhoto = useCallback(async () => {
    if (isCapturing || !isCameraReady) return;
    if (!mediaPermission?.granted) {
      const perm = await requestMediaPermission();
      if (!perm.granted) return;
    }
    try {
      setIsCapturing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      const frozenTime = new Date();

      await new Promise((r) => setTimeout(r, 80));

      if (viewShotRef.current) {
        const uri = await captureRef(viewShotRef, {
          format: "jpg",
          quality: 0.92,
        });
        const asset = await MediaLibrary.createAssetAsync(uri);
        await MediaLibrary.createAlbumAsync("GPS Map Camera", asset, false);
        setLastPhoto(uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      Alert.alert("Capture Error", "Could not save the photo. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, isCameraReady, mediaPermission, requestMediaPermission]);

  if (!cameraPermission) {
    return <View style={styles.loadingScreen} />;
  }

  if (!cameraPermission.granted) {
    return (
      <PermissionScreen
        title="Camera Access Required"
        message="GPS Map Camera needs camera access to take geo-tagged photos."
        onRequest={requestCameraPermission}
        canAskAgain={cameraPermission.canAskAgain}
      />
    );
  }

  const locationGranted = locationPermission?.granted ?? false;
  const showGpsCard = locationGranted && !gpsLoading;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad =
    Platform.OS === "web" ? 34 : insets.bottom + 12;

  return (
    <View style={styles.container} ref={viewShotRef}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        zoom={zoom}
        onCameraReady={() => setIsCameraReady(true)}
      />

      <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
        <TopBarIcon icon="flash-off" lib="Ionicons" />
        <TopBarIcon icon="grid" lib="Feather" />
        <TopBarIcon icon="file-text" lib="Feather" />
        <TopBarIcon icon="minus" lib="Feather" />
        <TopBarIcon icon="clock" lib="Feather" />
        <TopBarIcon icon="settings" lib="Feather" />
      </View>

      {!locationGranted && (
        <View style={styles.locationPrompt}>
          <TouchableOpacity
            style={styles.locationPromptBtn}
            onPress={async () => {
              await requestLocationPermission();
            }}
          >
            <MaterialIcons name="location-on" size={18} color={YELLOW} />
            <Text
              style={styles.locationPromptText}
              allowFontScaling={false}
            >
              Enable GPS for geo-tagging
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {locationGranted && gpsLoading && (
        <View style={styles.gpsCardContainer}>
          <View style={styles.gpsCard}>
            <View style={styles.gpsCardSkeleton}>
              <MaterialCommunityIcons
                name="compass"
                size={28}
                color={TEXT_SECONDARY}
              />
              <Text
                style={styles.gpsSearching}
                allowFontScaling={false}
              >
                GPS Signal Searching...
              </Text>
            </View>
          </View>
        </View>
      )}

      {showGpsCard && gpsData && (
        <View
          style={styles.gpsCardContainer}
          pointerEvents="none"
        >
          <View style={styles.gpsCard}>
            <View style={styles.gpsWatermark}>
              <MaterialIcons name="location-on" size={9} color={YELLOW} />
              <Text
                style={styles.gpsWatermarkText}
                allowFontScaling={false}
              >
                GPS Map Camera
              </Text>
            </View>

            <View style={styles.gpsCardInner}>
              <View style={styles.mapBox}>
                <MapThumbnail
                  latitude={gpsData.latitude}
                  longitude={gpsData.longitude}
                />
              </View>

              <View style={styles.gpsTextCol}>
                <Text
                  style={styles.gpsCityText}
                  allowFontScaling={false}
                  numberOfLines={2}
                >
                  {[gpsData.city, gpsData.state, gpsData.country]
                    .filter(Boolean)
                    .join(", ")}
                </Text>
                <Text
                  style={styles.gpsMetaText}
                  allowFontScaling={false}
                  numberOfLines={2}
                >
                  {gpsData.address}
                </Text>
                <Text
                  style={styles.gpsMetaText}
                  allowFontScaling={false}
                  numberOfLines={1}
                >
                  Lat {gpsData.latitude.toFixed(6)}° Long{" "}
                  {gpsData.longitude.toFixed(6)}°
                </Text>
                <Text
                  style={styles.gpsMetaText}
                  allowFontScaling={false}
                  numberOfLines={1}
                >
                  {formatTimestamp(timestamp)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      <View style={[styles.bottomSection, { paddingBottom: bottomPad }]}>
        <View style={styles.zoomRow}>
          {(["0.6x", "1x", "2x"] as const).map((z) => (
            <TouchableOpacity
              key={z}
              style={[
                styles.zoomBtn,
                zoomLabel === z && styles.zoomBtnActive,
              ]}
              onPress={() => handleZoom(z)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text
                style={[
                  styles.zoomBtnText,
                  zoomLabel === z && styles.zoomBtnTextActive,
                ]}
                allowFontScaling={false}
              >
                {z}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modeRow}
        >
          {MODES.map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[
                styles.modeItem,
                activeMode === mode && styles.modeItemActive,
              ]}
              onPress={() => setActiveMode(mode)}
            >
              <Text
                style={[
                  styles.modeText,
                  activeMode === mode && styles.modeTextActive,
                ]}
                allowFontScaling={false}
              >
                {mode}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.shutterBar}>
          <TouchableOpacity style={styles.shutterItem}>
            <View style={styles.previewCircle}>
              {lastPhoto ? (
                <Image
                  source={{ uri: lastPhoto }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.previewCircleEmpty} />
              )}
            </View>
            <Text
              style={styles.shutterLabel}
              allowFontScaling={false}
            >
              Preview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shutterItem}
            onPress={fetchLocation}
          >
            <View style={styles.shutterIconWrap}>
              <MaterialIcons name="location-pin" size={28} color="#ffffff" />
            </View>
            <Text
              style={styles.shutterLabel}
              allowFontScaling={false}
            >
              Locations
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shutterCenterWrap}
            onPress={capturePhoto}
            disabled={isCapturing}
          >
            <View
              style={[
                styles.shutterOuter,
                isCapturing && { opacity: 0.6 },
              ]}
            >
              <View style={styles.shutterInner} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shutterItem}>
            <View style={styles.shutterIconWrap}>
              <Feather name="folder" size={26} color="#ffffff" />
            </View>
            <Text
              style={styles.shutterLabel}
              allowFontScaling={false}
            >
              Storage
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shutterItem}>
            <View style={styles.shutterIconWrap}>
              <View style={styles.templateGrid}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={styles.templateCell} />
                ))}
              </View>
              <View style={styles.templateBadge}>
                <Text
                  style={styles.templateBadgeText}
                  allowFontScaling={false}
                >
                  1
                </Text>
              </View>
            </View>
            <Text
              style={styles.shutterLabel}
              allowFontScaling={false}
            >
              Template
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function TopBarIcon({
  icon,
  lib,
}: {
  icon: string;
  lib: "Ionicons" | "Feather" | "MaterialIcons";
}) {
  const IconComp =
    lib === "Ionicons" ? Ionicons : lib === "Feather" ? Feather : MaterialIcons;
  return (
    <TouchableOpacity style={styles.topBarIconWrap}>
      <IconComp name={icon as any} size={22} color="#ffffff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: "#000",
  },
  permissionScreen: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  permissionTitle: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  permissionMessage: {
    color: TEXT_SECONDARY,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  permissionBtn: {
    backgroundColor: YELLOW,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 50,
    marginTop: 8,
  },
  permissionBtnText: {
    color: "#000",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 10,
  },
  topBarIconWrap: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  locationPrompt: {
    position: "absolute",
    bottom: 220,
    left: 16,
    right: 16,
    zIndex: 20,
    alignItems: "center",
  },
  locationPromptBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: DARK_CARD,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: YELLOW,
  },
  locationPromptText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  gpsCardContainer: {
    position: "absolute",
    bottom: 215,
    left: 16,
    right: 16,
    zIndex: 20,
  },
  gpsCard: {
    backgroundColor: DARK_CARD,
    borderRadius: 8,
    padding: 12,
    overflow: "hidden",
  },
  gpsWatermark: {
    position: "absolute",
    top: -1,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(15,15,15,0.95)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 50,
    zIndex: 5,
  },
  gpsWatermarkText: {
    color: "#ccc",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
  },
  gpsCardSkeleton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 4,
  },
  gpsSearching: {
    color: TEXT_SECONDARY,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  gpsCardInner: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },
  mapBox: {
    width: 90,
    height: 90,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#2a2a2a",
  },
  gpsTextCol: {
    flex: 1,
    gap: 3,
  },
  gpsCityText: {
    color: "#ffffff",
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    lineHeight: 18,
  },
  gpsMetaText: {
    color: TEXT_SECONDARY,
    fontFamily: "Inter_400Regular",
    fontSize: 10.5,
    lineHeight: 15,
  },
  bottomSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#000",
    zIndex: 10,
  },
  zoomRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingTop: 14,
    paddingBottom: 8,
  },
  zoomBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomBtnActive: {
    backgroundColor: YELLOW,
  },
  zoomBtnText: {
    color: TEXT_SECONDARY,
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  zoomBtnTextActive: {
    color: "#000",
  },
  modeRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 4,
    alignItems: "center",
  },
  modeItem: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 50,
  },
  modeItemActive: {
    backgroundColor: YELLOW,
  },
  modeText: {
    color: TEXT_SECONDARY,
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  modeTextActive: {
    color: "#000",
  },
  shutterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 8,
    paddingBottom: 8,
    height: 108,
  },
  shutterItem: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  shutterIconWrap: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  previewCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "#fff",
    overflow: "hidden",
    backgroundColor: "#2a2a2a",
  },
  previewCircleEmpty: {
    flex: 1,
    backgroundColor: "#2a2a2a",
  },
  shutterLabel: {
    color: TEXT_SECONDARY,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  shutterCenterWrap: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 3,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#fff",
  },
  templateGrid: {
    width: 26,
    height: 26,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
    alignContent: "space-between",
    justifyContent: "space-between",
  },
  templateCell: {
    width: 10,
    height: 10,
    borderWidth: 1.5,
    borderColor: "#fff",
    borderRadius: 1,
  },
  templateBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
  },
  templateBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
});
