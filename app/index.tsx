import { useState, useEffect } from "react";
import {
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppleMaps, GoogleMaps } from "expo-maps";
import * as Location from "expo-location";

// Clean minimal style similar to Rapido/Swiggy/Uber
// Generated from mapstyle.withgoogle.com — muted colors, hidden POIs, simplified roads
const MAP_STYLE = JSON.stringify([
  { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
  {
    featureType: "administrative.land_parcel",
    elementType: "labels.text.fill",
    stylers: [{ color: "#bdbdbd" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#eeeeee" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#e5e5e5" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9e9e9e" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "road.arterial",
    elementType: "labels.text.fill",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#dadada" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#616161" }],
  },
  {
    featureType: "road.local",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9e9e9e" }],
  },
  {
    featureType: "transit.line",
    elementType: "geometry",
    stylers: [{ color: "#e5e5e5" }],
  },
  {
    featureType: "transit.station",
    elementType: "geometry",
    stylers: [{ color: "#eeeeee" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#c9c9c9" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9e9e9e" }],
  },
]);

export default function HomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [address, setAddress] =
    useState<Location.LocationGeocodedAddress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      setLocation(loc);

      try {
        const [geo] = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        if (geo) setAddress(geo);
      } catch (e) {
        console.error(`Here's the error: `, e);
        // Geocoder not available on this device
      }
    })();
  }, []);

  if (errorMsg) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.error}>{errorMsg}</Text>
      </SafeAreaView>
    );
  }

  if (!location) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12, color: "#666" }}>
          Getting location...
        </Text>
      </SafeAreaView>
    );
  }

  const { coords } = location;
  const cameraPosition = {
    coordinates: { latitude: coords.latitude, longitude: coords.longitude },
    zoom: 16,
  };

  const accuracyRadius = coords.accuracy ?? 50;

  return (
    <View style={styles.container}>
      {/* Map */}
      {Platform.OS === "ios" ? (
        <AppleMaps.View
          style={styles.map}
          cameraPosition={cameraPosition}
          properties={{ isMyLocationEnabled: true }}
          uiSettings={{ myLocationButtonEnabled: true, compassEnabled: true }}
          circles={[
            {
              center: {
                latitude: coords.latitude,
                longitude: coords.longitude,
              },
              radius: accuracyRadius,
              color: "rgba(66, 133, 244, 0.15)",
              lineColor: "rgba(66, 133, 244, 0.5)",
              lineWidth: 1,
            },
          ]}
        />
      ) : (
        <GoogleMaps.View
          style={styles.map}
          cameraPosition={cameraPosition}
          properties={{
            isMyLocationEnabled: true,
            mapStyleOptions: { json: MAP_STYLE },
          }}
          uiSettings={{ myLocationButtonEnabled: true, compassEnabled: true }}
          circles={[
            {
              center: {
                latitude: coords.latitude,
                longitude: coords.longitude,
              },
              radius: accuracyRadius,
              color: "#264285F4",
              lineColor: "#804285F4",
              lineWidth: 2,
            },
          ]}
        />
      )}

      {/* Bottom drawer */}
      <View style={[styles.drawer, expanded && styles.drawerExpanded]}>
        <Pressable
          onPress={() => setExpanded(!expanded)}
          style={styles.handleArea}
        >
          <View style={styles.handle} />
        </Pressable>

        <Text style={styles.drawerTitle}>📍 Current Location</Text>

        {address && (
          <Text style={styles.address}>
            {address.formattedAddress ||
              [
                address.streetNumber,
                address.street,
                address.city,
                address.region,
                address.country,
              ]
                .filter(Boolean)
                .join(", ")}
          </Text>
        )}

        <View style={styles.coordRow}>
          <Text style={styles.coordLabel}>Lat</Text>
          <Text style={styles.coordValue}>{coords.latitude.toFixed(6)}</Text>
          <Text style={styles.coordLabel}>Lng</Text>
          <Text style={styles.coordValue}>{coords.longitude.toFixed(6)}</Text>
        </View>

        {expanded && (
          <>
            <View style={styles.coordRow}>
              {coords.altitude != null && (
                <>
                  <Text style={styles.coordLabel}>Alt</Text>
                  <Text style={styles.coordValue}>
                    {coords.altitude.toFixed(1)}m
                  </Text>
                </>
              )}
              {coords.accuracy != null && (
                <>
                  <Text style={styles.coordLabel}>Accuracy</Text>
                  <Text style={styles.coordValue}>
                    ±{coords.accuracy.toFixed(0)}m
                  </Text>
                </>
              )}
            </View>
            <View style={styles.coordRow}>
              {coords.speed != null && (
                <>
                  <Text style={styles.coordLabel}>Speed</Text>
                  <Text style={styles.coordValue}>
                    {coords.speed.toFixed(1)} m/s
                  </Text>
                </>
              )}
              {coords.heading != null && (
                <>
                  <Text style={styles.coordLabel}>Heading</Text>
                  <Text style={styles.coordValue}>
                    {coords.heading.toFixed(1)}°
                  </Text>
                </>
              )}
            </View>
            {coords.altitudeAccuracy != null && (
              <View style={styles.coordRow}>
                <Text style={styles.coordLabel}>Alt Accuracy</Text>
                <Text style={styles.coordValue}>
                  ±{coords.altitudeAccuracy.toFixed(1)}m
                </Text>
              </View>
            )}
            <View style={styles.coordRow}>
              <Text style={styles.coordLabel}>Timestamp</Text>
              <Text style={styles.coordValue}>
                {new Date(location.timestamp).toLocaleTimeString()}
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  error: { fontSize: 16, color: "red", textAlign: "center", padding: 20 },
  drawer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 36,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 10,
  },
  drawerExpanded: {
    paddingBottom: 48,
  },
  handleArea: {
    alignItems: "center",
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#ccc",
    borderRadius: 2,
  },
  drawerTitle: { fontSize: 18, fontWeight: "700", marginBottom: 6 },
  address: { fontSize: 14, color: "#444", marginBottom: 10 },
  coordRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  coordLabel: { fontSize: 12, color: "#888", fontWeight: "600" },
  coordValue: { fontSize: 13, fontWeight: "500", marginRight: 12 },
});
