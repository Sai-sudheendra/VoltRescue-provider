// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAAyrEFXbkXBLdLL5GfC1uhKtwXtyxw2Co",
  authDomain: "provider-be5bb.firebaseapp.com",
  databaseURL: "https://provider-be5bb-default-rtdb.firebaseio.com",
  projectId: "provider-be5bb",
  storageBucket: "provider-be5bb.appspot.com",
  messagingSenderId: "369217308539",
  appId: "1:369217308539:android:15ed20e5b6899114845fde"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

const requestsList = document.getElementById('requestsList');
const noRequests = document.getElementById('noRequests');
const loader = document.getElementById('loader');

auth.onAuthStateChanged(user => {
  if (user) {
    listenForRequests();
  } else {
    window.location.href = "index.html";
  }
});

function listenForRequests() {
  loader.hidden = false;
  requestsList.hidden = true;
  noRequests.hidden = true;

  db.collection('customerRequests')
    .where('status', '==', 'pending')
    .orderBy('timestamp', 'desc')
    .onSnapshot(snapshot => {
      loader.hidden = true;

      if (snapshot.empty) {
        requestsList.hidden = true;
        noRequests.hidden = false;
        return;
      }

      noRequests.hidden = true;
      requestsList.hidden = false;
      requestsList.innerHTML = '';

      snapshot.forEach(doc => {
        const request = doc.data();
        const id = doc.id;

        const li = document.createElement('li');
        li.className = 'request-item';

        const mapLink = `https://www.google.com/maps?q=${request.latitude},${request.longitude}`;
        const time = request.timestamp?.seconds
          ? new Date(request.timestamp.seconds * 1000).toLocaleString()
          : "N/A";

        li.innerHTML = `
          <div class="request-header"><strong>${request.customerName || "Unknown"}</strong></div>
          <div class="request-detail">Phone: <a href="tel:${request.customerPhone}">${request.customerPhone}</a></div>
          <div class="request-detail">Vehicle: ${request.vehicle || "Not specified"}</div>
          <div class="request-detail">Service: ${request.serviceType}</div>
          <div class="request-detail">Location: <a href="${mapLink}" target="_blank">View on Google Maps</a></div>
          <div class="request-detail">Time: ${time}</div>
          <div class="request-actions">
            <button class="accept-btn">Accept</button>
            <button class="reject-btn">Reject</button>
          </div>
        `;

        // Accept request
        li.querySelector('.accept-btn').addEventListener('click', () => {
          navigator.geolocation.getCurrentPosition(
            position => {
              db.collection('customerRequests').doc(id).update({
                status: 'accepted',
                providerId: auth.currentUser.uid,
                providerLocation: {
                  lat: position.coords.latitude,
                  lng: position.coords.longitude
                },
                acceptedAt: firebase.firestore.FieldValue.serverTimestamp()
              }).then(() => {
                alert('Request accepted!');
                window.location.href = `details.html?requestId=${id}`;
              }).catch(err => {
                alert('Error accepting request: ' + err.message);
              });
            },
            error => {
              alert('Please allow location access to accept the request.');
            }
          );
        });

        // Reject request
        li.querySelector('.reject-btn').addEventListener('click', () => {
          if (confirm('Are you sure you want to reject this request?')) {
            db.collection('customerRequests').doc(id).update({
              status: 'rejected',
              rejectedAt: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(err => {
              alert('Error rejecting request: ' + err.message);
            });
          }
        });

        requestsList.appendChild(li);
      });
    });
}
