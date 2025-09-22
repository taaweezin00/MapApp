import React, { useState, useEffect, useRef } from "react";
import { 
  StyleSheet, 
  View, 
  FlatList, 
  Text, 
  TouchableOpacity, 
  Modal, 
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

export default function MapScreen() {
  const [location, setLocation] = useState<any>(null);
  const [savedPlaces, setSavedPlaces] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [placeName, setPlaceName] = useState("");
  const [placeDesc, setPlaceDesc] = useState("");
  const [showPlacesList, setShowPlacesList] = useState(false);

  const mapRef = useRef<MapView | null>(null);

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

  const getCurrentLocation = async () => {
    try {
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);

      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      }
    } catch (error) {
      Alert.alert("Error", "Unable to get current location");
    }
  };

  const savePlace = () => {
    if (location && placeName.trim()) {
      const newPlace = {
        id: Date.now().toString(),
        name: placeName.trim(),
        desc: placeDesc.trim(),
        coords: location,
      };
      
      setSavedPlaces([...savedPlaces, newPlace]);
      setPlaceName("");
      setPlaceDesc("");
      setModalVisible(false);
      
      Alert.alert("Success", "สถานที่ถูกบันทึกเรียบร้อยแล้ว!");
    } else {
      Alert.alert("Error", "กรุณากรอกชื่อสถานที่");
    }
  };

  const goToPlace = (place: any) => {
    setLocation(place.coords);
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: place.coords.latitude,
          longitude: place.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    }
    setShowPlacesList(false);
  };

  const deletePlace = (id: string) => {
    Alert.alert(
      "ลบสถานที่",
      "คุณแน่ใจว่าต้องการลบสถานที่นี้?",
      [
        { text: "ยกเลิก", style: "cancel" },
        { 
          text: "ลบ", 
          style: "destructive",
          onPress: () => {
            setSavedPlaces(savedPlaces.filter(place => place.id !== id));
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={
          location && {
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }
        }
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {savedPlaces.map((place) => (
          <Marker
            key={place.id}
            coordinate={place.coords}
            title={place.name}
            description={place.desc}
            pinColor="#4A90E2"
          />
        ))}
      </MapView>

      {/* Floating Action Buttons */}
      <View style={styles.floatingButtons}>
        <TouchableOpacity 
          style={[styles.fab, styles.currentLocationFab]}
          onPress={getCurrentLocation}
        >
          <Ionicons name="locate" size={24} color="#4A90E2" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.fab, styles.savePlaceFab]}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="bookmark" size={24} color="#fff" />
        </TouchableOpacity>
        
        {savedPlaces.length > 0 && (
          <TouchableOpacity 
            style={[styles.fab, styles.placesListFab]}
            onPress={() => setShowPlacesList(!showPlacesList)}
          >
            <Ionicons 
              name={showPlacesList ? "close" : "list"} 
              size={24} 
              color="#fff" 
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Saved Places List */}
      {showPlacesList && (
        <View style={styles.placesListContainer}>
          <Text style={styles.placesListTitle}>สถานที่ที่บันทึกไว้</Text>
          <FlatList
            data={savedPlaces}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity 
                onPress={() => goToPlace(item)} 
                style={styles.placeItem}
              >
                <View style={styles.placeInfo}>
                  <Text style={styles.placeName}>{item.name}</Text>
                  {item.desc ? (
                    <Text style={styles.placeDesc}>{item.desc}</Text>
                  ) : null}
                </View>
                <View style={styles.placeActions}>
                  <TouchableOpacity 
                    onPress={() => goToPlace(item)}
                    style={styles.actionButton}
                  >
                    <MaterialIcons name="place" size={20} color="#4A90E2" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => deletePlace(item.id)}
                    style={styles.actionButton}
                  >
                    <MaterialIcons name="delete" size={20} color="#e74c3c" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
            style={styles.placesList}
          />
        </View>
      )}

      {/* Save Place Modal */}
      <Modal 
        visible={modalVisible} 
        transparent 
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>บันทึกสถานที่</Text>
            
            <TextInput
              style={styles.input}
              placeholder="ชื่อสถานที่ *"
              value={placeName}
              onChangeText={setPlaceName}
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="คำอธิบาย (ไม่จำเป็น)"
              value={placeDesc}
              onChangeText={setPlaceDesc}
              multiline
              numberOfLines={3}
              placeholderTextColor="#999"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>ยกเลิก</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.modalButton, 
                  styles.saveButton,
                  !placeName.trim() && styles.saveButtonDisabled
                ]}
                onPress={savePlace}
                disabled={!placeName.trim()}
              >
                <Text style={styles.saveButtonText}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  map: { 
    flex: 1 
  },
  floatingButtons: {
    position: "absolute",
    top: 16,
    right: 16,
    alignItems: "flex-end",
    zIndex: 10,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  currentLocationFab: {
    backgroundColor: "#fff",
  },
  savePlaceFab: {
    backgroundColor: "#4A90E2",
  },
  placesListFab: {
    backgroundColor: "#27ae60",
  },
  placesListContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    maxHeight: "50%",
  },
  placesListTitle: {
    fontSize: 18,
    fontWeight: "bold",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    color: "#333",
  },
  placesList: {
    flex: 1,
  },
  placeItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  placeInfo: {
    flex: 1,
    marginRight: 12,
  },
  placeName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  placeDesc: {
    fontSize: 14,
    color: "#666",
  },
  placeActions: {
    flexDirection: "row",
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    margin: 20,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    marginBottom: 16,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
  },
  saveButton: {
    backgroundColor: "#4A90E2",
  },
  saveButtonDisabled: {
    backgroundColor: "#ccc",
  },
  cancelButtonText: {
    color: "#666",
    fontWeight: "bold",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});