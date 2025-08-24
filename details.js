// Provider Firebase config
const providerFirebaseConfig = {
  apiKey: "AIzaSyAAyrEFXbkXBLdLL5GfC1uhKtwXtyxw2Co",
  authDomain: "provider-be5bb.firebaseapp.com",
  databaseURL: "https://provider-be5bb-default-rtdb.firebaseio.com/",
  projectId: "provider-be5bb",
  storageBucket: "provider-be5bb.appspot.com",
  messagingSenderId: "369217308539",
  appId: "1:369217308539:android:15ed20e5b6899114845fde"
};

// Customer Firebase config (replace with your actual customer config)
const customerFirebaseConfig = {
  apiKey: "AIzaSyAqrdaF-b89oIkq5pcPU5S29HdbvuuVFdI",
  authDomain: "customer-cf63b.firebaseapp.com",
  databaseURL: "https://customer-cf63b-default-rtdb.firebaseio.com",
  projectId: "customer-cf63b",
  storageBucket: "customer-cf63b.appspot.com",
  messagingSenderId: "994638162715",
  appId: "1:994638162715:android:869a9f3ea345edb12dc1be"
};

// Initialize Firebase apps
const providerApp = firebase.initializeApp(providerFirebaseConfig, "providerApp");
const customerApp = firebase.initializeApp(customerFirebaseConfig, "customerApp");

// Get database references
const providerDb = providerApp.database();
const customerDb = customerApp.database();

// Get requestId from URL query
const urlParams = new URLSearchParams(window.location.search);
const requestId = urlParams.get('requestId');

if (!requestId) {
  alert("Request ID is missing in URL. Cannot proceed.");
  document.getElementById('providerForm').style.display = 'none';
}

document.getElementById('providerForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const paymentId = document.getElementById('paymentId').value.trim();
  const statusMessage = document.getElementById('statusMessage');

  if (!name || !phone || !paymentId) {
    statusMessage.textContent = 'Please fill in all fields.';
    return;
  }

  if (!requestId) {
    statusMessage.textContent = 'Missing request ID, cannot submit.';
    return;
  }

  try {
    // Get location via browser geolocation API
    const position = await new Promise((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject)
    );

    const location = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      updatedAt: new Date().toISOString()
    };

    const providerData = {
      name,
      phone,
      paymentId,
      createdAt: new Date().toISOString()
    };

    // Write to provider Firebase DB
    await providerDb.ref(`providers/${requestId}`).set(providerData);
    await providerDb.ref(`locations/${requestId}`).set(location);

    // Write to customer Firebase DB
    await customerDb.ref(`providers/${requestId}`).set(providerData);
    await customerDb.ref(`locations/${requestId}`).set(location);

    statusMessage.textContent = 'Details submitted successfully! Redirecting...';
    document.getElementById('providerForm').reset();

    setTimeout(() => {
      window.location.href = `tracking.html?requestId=${requestId}`;
    }, 1500);

  } catch (error) {
    console.error('Firebase or Geolocation error:', error);
    statusMessage.textContent = 'Error submitting details or obtaining location.';
  }
});
