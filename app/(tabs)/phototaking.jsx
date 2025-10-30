import AntDesign from "@expo/vector-icons/AntDesign";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { useMemo, useRef, useState } from "react";
import { Button, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { identifyPlantMulti } from "../api/api";
import { app } from "../api/firebase";
import dummyData from "./dummyPlantData.json";

const storage = getStorage(app);

export default function App() {
  //  Hooks FIRST
  const [status, requestPermission] = useCameraPermissions();
  const router = useRouter();
  const cameraRef = useRef(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [captured, setCaptured] = useState(null);
  const [facing, setFacing] = useState("back");
  const maxShots = 3;
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);

  const takenCount = useMemo(() => photos.length + (captured ? 1 : 0), [photos, captured]);
  const isFinal = useMemo(() => takenCount >= maxShots, [takenCount, maxShots]);
  const needsPermission = !status || !status.granted;

  // Helpers 
  function parseRational(v) {
    if (typeof v === "number") return v;
    if (typeof v === "string" && v.includes("/")) {
      const [n, d] = v.split("/").map(Number);
      if (!isNaN(n) && !isNaN(d) && d !== 0) return n / d;
    }
    const n = Number(v);
    return isNaN(n) ? null : n;
  }
  function dmsToDecimal(d, m, s, ref) {
    const sign = ref === "S" || ref === "W" ? -1 : 1;
    return sign * (d + (m || 0) / 60 + (s || 0) / 3600);
  }
  function getGpsFromExif(exif) {
    if (!exif) return null;
    if (typeof exif.GPSLatitude === "number" && typeof exif.GPSLongitude === "number") {
      return { latitude: exif.GPSLatitude, longitude: exif.GPSLongitude };
    }
    if (exif.GPSLatitude && exif.GPSLongitude) {
      const latArr = Array.isArray(exif.GPSLatitude) ? exif.GPSLatitude : [exif.GPSLatitude];
      const lonArr = Array.isArray(exif.GPSLongitude) ? exif.GPSLongitude : [exif.GPSLongitude];
      const dLat = parseRational(latArr[0]);
      const mLat = parseRational(latArr[1] ?? 0);
      const sLat = parseRational(latArr[2] ?? 0);
      const dLon = parseRational(lonArr[0]);
      const mLon = parseRational(lonArr[1] ?? 0);
      const sLon = parseRational(lonArr[2] ?? 0);
      const latRef = exif.GPSLatitudeRef || (dLat < 0 ? "S" : "N");
      const lonRef = exif.GPSLongitudeRef || (dLon < 0 ? "W" : "E");
      return {
        latitude: dmsToDecimal(Math.abs(dLat), Math.abs(mLat), Math.abs(sLat), latRef),
        longitude: dmsToDecimal(Math.abs(dLon), Math.abs(mLon), Math.abs(sLon), lonRef),
      };
    }
    return null;
  }
  async function getGpsWithFallback(exif) {
    const fromExif = getGpsFromExif(exif);
    if (fromExif) return { source: "exif", ...fromExif };

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    const loc = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise((res) => setTimeout(() => res(null), 4000)),
    ]);
    if (!loc) return null;

    return {
      source: "device",
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
  }

  function addPhoto(newPhoto) {
    if (!newPhoto?.uri) return;
    setPhotos(prev => {
      const remaining = Math.max(0, maxShots - prev.length);
      if (remaining <= 0) return prev;
      const next = [...prev, newPhoto].slice(0, maxShots);
      return next;
    });
    setCaptured(null);
  }

  async function handleIdentifyWith(staged) {
    setUploading(true);
    try {
      const urls = [];
      let firstCoords = null;

      for (let i = 0; i < staged.length; i++) {
        const pic = staged[i];
        const resp = await fetch(pic.uri);
        if (!resp.ok) {
          console.warn("fetch(uri) failed for", pic.uri, resp.status);
          continue;
        }
        const blob = await resp.blob();

        const storageRef_ = ref(storage, `user_images/${pic.id}.jpg`);
        await uploadBytes(storageRef_, blob, { contentType: "image/jpeg" });
        const url = await getDownloadURL(storageRef_);
        urls.push(url);

        if (i === 0) {
          firstCoords = await getGpsWithFallback(pic.exif);
        }
      }

      const useMockData = false;
      const results = useMockData ? dummyData : await identifyPlantMulti(urls);

      router.push({
        pathname: "/identification",
        params: {
          results: JSON.stringify(results),
          downloadUrl1: urls[0] ?? "",
          downloadUrl2: urls[1] ?? "",
          downloadUrl3: urls[2] ?? "",
          photoCoords: firstCoords ? JSON.stringify(firstCoords) : "",
          count: String(urls.length),
        },
      });
    } catch (e) {
      console.warn("identify failed:", e);
    } finally {
      setUploading(false);
    }
  }


  // Event handlers
  const takePicture = async () => {
    try {
      if (!cameraReady || !cameraRef.current) return;
      const photo = await cameraRef.current.takePictureAsync({ exif: true, base64: true });
      setCaptured({ uri: photo?.uri, exif: photo?.exif, base64: photo?.base64 });
    } catch (e) {
      console.warn("takePicture failed:", e);
    }
  };

  const onRetake = () => setCaptured(null);

  const onContinue = () => {
    if (!captured?.uri) return;
    addPhoto({ id: uuidv4(), ...captured });
  };

  const onIdentify = async () => {
    const staged = [...photos];
    if (captured?.uri && staged.length < maxShots) {
      staged.push({ id: uuidv4(), ...captured });
    }
    if (staged.length !== maxShots) return;
    await handleIdentifyWith(staged);
  };

  const pickFromLibrary = async () => {
    const remaining = maxShots - (photos.length + (captured ? 1 : 0));
    if (remaining <= 0) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alert("We need access to your photo library to pick images.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      exif: true,
      base64: true,
      quality: 1,
    });

    if (result.canceled) return;

    if (captured?.uri) addPhoto({ id: uuidv4(), ...captured });

    for (const a of (result.assets ?? []).slice(0, remaining)) {
      addPhoto({ id: uuidv4(), uri: a.uri, exif: a.exif, base64: a.base64 });
    }
  };

  const toggleFacing = () => setFacing(prev => (prev === "back" ? "front" : "back"));

  // Render (permission gate *after* hooks)
  if (needsPermission) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center" }}>
          We need your permission to use the camera
        </Text>
        <Button onPress={requestPermission} title="Grant permission" />
      </View>
    );
  }

  const renderPicture = () => {
    const clamped = Math.min(takenCount, maxShots);
    return (
      <View style={{ flex: 1, backgroundColor: "#EEE7D0", paddingVertical: 12, alignItems: "center" }}>
        <Text style={{ marginVertical: 8 }}>{`Photo ${clamped} of ${maxShots}`}</Text>
        <Image source={{ uri: captured.uri }} contentFit="contain" style={{ width: "100%", maxWidth: 450, aspectRatio: 1 }} />
        <Pressable onPress={onRetake} style={styles.card}><Text style={styles.link}>Retake Photo</Text></Pressable>
        {!isFinal ? (
          <Pressable onPress={onContinue} style={styles.card}><Text style={styles.link}>Continue to Next Photo</Text></Pressable>
        ) : (
          <Pressable disabled={uploading} onPress={onIdentify} style={[styles.card, uploading && { opacity: 0.5 }]}>
            <Text style={styles.link}>{uploading ? "Uploading…" : "Upload & Identify"}</Text>
          </Pressable>
        )}
        <Text style={{ marginTop: 6, opacity: 0.6 }}>stored: {photos.length}</Text>
      </View>
    );
  };

  const renderCamera = () => (
    <CameraView
      style={styles.camera}
      ref={cameraRef}
      facing={facing}
      mute={false}
      onCameraReady={() => setCameraReady(true)}
    >
      <View style={styles.shutterContainer}>
        <Pressable onPress={pickFromLibrary}>
          <AntDesign name="upload" size={32} color="white" />
        </Pressable>
        <Pressable onPress={takePicture} disabled={!cameraReady}>
          {({ pressed }) => (
            <View style={[styles.shutterBtn, { opacity: !cameraReady ? 0.4 : pressed ? 0.5 : 1 }]}>
              <View style={[styles.shutterBtnInner, { backgroundColor: "white"}]} />
            </View>
          )}
        </Pressable>
        <Pressable onPress={toggleFacing}>
          <FontAwesome6 name="rotate-left" size={32} color="white" />
        </Pressable>
        {photos.length === maxShots && (
        <View style={styles.uploadContainer}>
          <Pressable
            disabled={uploading}
            onPress={onIdentify}
            style={[styles.card, { opacity: uploading ? 0.6 : 1 }]}
          >
            <Text style={styles.boardStyle}>
              {uploading ? 'Uploading…' : 'Upload & Identify'}
            </Text>
          </Pressable>
        </View>
        )}
      </View>
    </CameraView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {captured?.uri ? renderPicture() : renderCamera()}
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#EEE7D0" },
  camera: { flex: 1, width: "100%", paddingBottom: 80 },
  shutterContainer: {
    position: "absolute",
    bottom: 100,
    left: 0,
    width: "100%",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 30,
  },
  shutterBtn: {
    backgroundColor: "transparent",
    borderWidth: 5,
    borderColor: "white",
    width: 85,
    height: 85,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterBtnInner: { width: 70, height: 70, borderRadius: 50 },
  card: {
    width: 300,
    backgroundColor: "#cee1ad",
    paddingVertical: 18,
    borderRadius: 5,
    marginVertical: 18,
    alignSelf: "center",
    alignItems: "center",
  },
  link: {
    borderBottomWidth: 1,
    borderBottomColor: "rgb(95, 56, 29)",
    color: "rgb(95, 56, 29)",
    textAlign: "center",
  },
  boardStyle: {
      fontWeight: 'bold',
      fontSize: 22,
      textAlign: 'center',
      fontFamily: 'Courier',
      color: '#5f381d'
    },
  uploadContainer: {
    position: "absolute",
    bottom: 200,
    left: 30,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  }
})
