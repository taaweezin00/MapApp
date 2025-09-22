import React, { useState, useEffect } from "react";
import { StyleSheet, View, Button, FlatList, Text, TouchableOpacity, Modal, TextInput } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";

export default function App() {
  const [location, setLocation] = useState(null);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [placeName, setPlaceName] = useState("");
  const [placeDesc, setPlaceDesc] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);

  // ขอ permission และหาตำแหน่งเริ่มต้น
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access location was denied");
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  // กดหาตำแหน่งปัจจุบัน
  const getCurrentLocation = async () => {
    let loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
  };

  // กดบันทึกสถานที่
  const savePlace = () => {
    if (location && placeName) {
      setSavedPlaces([
        ...savedPlaces,
        {
          id: Date.now().toString(),
          name: placeName,
          desc: placeDesc,
          coords: location,
        },
      ]);
      setPlaceName("");
      setPlaceDesc("");
      setModalVisible(false);
    }
  };

  // กดที่รายการสถานที่
  const goToPlace = (place) => {
    setSelectedPlace(place);
    setLocation(place.coords);
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={
          location && {
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }
        }
      >
        {location && <Marker coordinate={location} title="Current Location" />}
        {savedPlaces.map((place) => (
          <Marker
            key={place.id}
            coordinate={place.coords}
            title={place.name}
            description={place.desc}
          />
        ))}
      </MapView>

      <View style={styles.buttons}>
        <Button title="ตำแหน่งปัจจุบัน" onPress={getCurrentLocation} />
        <Button title="บันทึกสถานที่" onPress={() => setModalVisible(true)} />
      </View>

      <FlatList
        data={savedPlaces}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => goToPlace(item)} style={styles.listItem}>
            <Text style={{ fontWeight: "bold" }}>{item.name}</Text>
            <Text>{item.desc}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Modal สำหรับกรอกข้อมูลสถานที่ */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modal}>
          <TextInput
            style={styles.input}
            placeholder="ชื่อสถานที่"
            value={placeName}
            onChangeText={setPlaceName}
          />
          <TextInput
            style={styles.input}
            placeholder="คำบรรยาย"
            value={placeDesc}
            onChangeText={setPlaceDesc}
          />
          <Button title="บันทึก" onPress={savePlace} />
          <Button title="ยกเลิก" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  buttons: {
    position: "absolute",
    top: 40,
    left: 10,
    right: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  listItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  modal: {
    marginTop: 150,
    margin: 20,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginBottom: 10,
    borderRadius: 5,
  },
});
