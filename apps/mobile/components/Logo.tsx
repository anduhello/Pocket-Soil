import { Image, Text, View } from "react-native";

/** Pocket Soil wordmark used by the native sign-in experience. */
export default function Logo({
  width = 190,
  height = 52,
  fill = "#243226",
}: {
  width?: number;
  height?: number;
  fill?: string;
}) {
  const markSize = Math.min(height, 48);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="小土壤 Pocket Soil"
      style={{ alignItems: "center", flexDirection: "row", gap: 10, width }}
    >
      <Image
        source={require("../assets/icon.png")}
        style={{ height: markSize, width: markSize }}
        resizeMode="contain"
      />
      <View>
        <Text style={{ color: fill, fontSize: 21, fontWeight: "700" }}>
          小土壤
        </Text>
        <Text
          style={{ color: fill, fontSize: 10, letterSpacing: 1.7, marginTop: 1 }}
        >
          POCKET SOIL
        </Text>
      </View>
    </View>
  );
}
