// Get requestId from URL
const urlParams = new URLSearchParams(window.location.search);
const requestId = urlParams.get("requestId");

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAAyrEFXbkXBLdLL5GfC1uhKtwXtyxw2Co",
  authDomain: "provider-be5bb.firebaseapp.com",
  projectId: "provider-be5bb",
  databaseURL: "https://provider-be5bb-default-rtdb.firebaseio.com",
  storageBucket: "provider-be5bb.appspot.com",
  messagingSenderId: "369217308539",
  appId: "1:369217308539:android:15ed20e5b6899114845fde"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

let map;
let customerMarker;
let providerMarker;
let customerLatLng = null;
let routeLine = null;  // <-- For navigation polyline

const providerIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/64/64572.png',
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40]
});

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function updateDistanceAndTime(pLat, pLng, cLat, cLng) {
  const distance = calculateDistance(pLat, pLng, cLat, cLng);
  const averageSpeed = 40;
  const etaMinutes = Math.round((distance / averageSpeed) * 60);
  document.getElementById("distance").textContent = distance.toFixed(2) + " km";
  document.getElementById("eta").textContent = etaMinutes + " mins";
}

function initMap(lat, lng) {
  map = L.map('map').setView([lat, lng], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: 'Map data © OpenStreetMap contributors'
  }).addTo(map);
}

function drawRouteLine(providerLatLng, customerLatLng) {
  // Remove old route line if exists
  if (routeLine) {
    map.removeLayer(routeLine);
  }
  // Draw new line between provider and customer
  routeLine = L.polyline([providerLatLng, customerLatLng], {color: 'green', weight: 5}).addTo(map);
}

function getRequestData() {
  db.collection("customerRequests").doc(requestId).get()
    .then((doc) => {
      if (!doc.exists) {
        alert("Request not found.");
        return;
      }

      const data = doc.data();

      if (data.customerLocation) {
        customerLatLng = {
          lat: data.customerLocation.lat,
          lng: data.customerLocation.lng
        };
      } else if (data.latitude && data.longitude) {
        customerLatLng = {
          lat: data.latitude,
          lng: data.longitude
        };
      }

      if (!customerLatLng) {
        alert("Customer location not available.");
        return;
      }

      initMap(customerLatLng.lat, customerLatLng.lng);

      customerMarker = L.marker([customerLatLng.lat, customerLatLng.lng])
        .addTo(map)
        .bindPopup(`Customer: ${data.customerName || "N/A"}`)
        .openPopup();

      if (data.providerLocation) {
        const providerLatLng = {
          lat: data.providerLocation.lat,
          lng: data.providerLocation.lng
        };
        providerMarker = L.marker([providerLatLng.lat, providerLatLng.lng], { icon: providerIcon })
          .addTo(map)
          .bindPopup("You (Provider)");

        updateDistanceAndTime(providerLatLng.lat, providerLatLng.lng, customerLatLng.lat, customerLatLng.lng);
        drawRouteLine(providerLatLng, customerLatLng);
      }

      trackProviderLocation();
    })
    .catch((error) => {
      console.error("Error loading request:", error);
      alert("Failed to load request.");
    });
}

function trackProviderLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation not supported.");
    return;
  }

  navigator.geolocation.watchPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const providerLatLng = { lat, lng };

      if (providerMarker) {
        map.removeLayer(providerMarker);
      }

      providerMarker = L.marker([lat, lng], { icon: providerIcon })
        .addTo(map)
        .bindPopup("You (Provider)");

      db.collection("customerRequests").doc(requestId).update({
        providerLocation: providerLatLng
      });

      if (customerLatLng) {
        updateDistanceAndTime(lat, lng, customerLatLng.lat, customerLatLng.lng);
        drawRouteLine(providerLatLng, customerLatLng);
      }
    },
    (error) => {
      console.error("Geolocation error:", error);
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    }
  );
}

window.onload = getRequestData;
