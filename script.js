import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// Firebase configuration

const firebaseConfig = {
    apiKey: "AIzaSyCJvENCVVsDIc1NYWTfLzGqbhHxY3qesSw",
    authDomain: "hospital-management-syst-5913e.firebaseapp.com",
    projectId: "hospital-management-syst-5913e",
    storageBucket: "hospital-management-syst-5913e.firebasestorage.app",
    messagingSenderId: "324571083614",
    appId: "1:324571083614:web:2311cd497b7e06dc6b95cf"
};


// Initialize Firebase

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

console.log("Hospital Resource Tracker loaded successfully!");


// Display messages

window.showMessage = function(service) {
    alert(
        service + " feature is coming soon! Please check back later."
    );
};


// Get hospitals from Firebase

async function getHospitals() {

    try {

        const snapshot = await getDocs(
            collection(db, "hospitals")
        );

        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

    } catch (error) {

        console.error("Firebase error:", error);

        alert("Unable to load hospital information. Please try again.");

        return [];

    }

}


// Display hospital information

function displayHospitals(hospitals) {

    const results = document.getElementById("locationResults");

    if (!results) return;

    results.innerHTML = "";

    if (hospitals.length === 0) {

        results.textContent = "No hospitals found.";

        return;

    }

    hospitals.forEach(hospital => {

        const card = document.createElement("div");

        card.className = "hospital-card";

        const name = document.createElement("h3");

        name.textContent = hospital.name || "Hospital";

        const location = document.createElement("p");

        location.textContent =
            "Location: " +
            (hospital.area || "") +
            ", " +
            (hospital.city || "");

        const beds = document.createElement("p");

        beds.textContent =
            "Available Beds: " +
            (hospital.availableBeds ?? 0) +
            " / " +
            (hospital.totalBeds ?? 0);

        const oxygen = document.createElement("p");

        oxygen.textContent =
            "Available Oxygen Cylinders: " +
            (hospital.availableOxygen ?? 0) +
            " / " +
            (hospital.totalOxygen ?? 0);

        card.appendChild(name);

        card.appendChild(location);

        card.appendChild(beds);

        card.appendChild(oxygen);

        results.appendChild(card);

    });

}


// Search hospitals by city or area

window.searchByLocation = async function() {

    const input = document.getElementById("locationInput");

    if (!input) return;

    const search = input.value.trim().toLowerCase();

    const results = document.getElementById("locationResults");

    if (!search) {

        results.textContent = "Please enter a city or area.";

        return;

    }

    results.textContent = "Searching hospitals...";

    const hospitals = await getHospitals();

    const filtered = hospitals.filter(hospital => {

        const city = (hospital.city || "").toLowerCase();

        const area = (hospital.area || "").toLowerCase();

        return city.includes(search) || area.includes(search);

    });

    displayHospitals(filtered);

};


// Calculate distance between two locations

function calculateDistance(lat1, lon1, lat2, lon2) {

    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;

    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );

    return R * c;

}


// Find nearby hospitals

window.findNearbyHospitals = async function() {

    const results = document.getElementById("locationResults");

    if (!navigator.geolocation) {

        results.textContent =
            "Geolocation is not supported by your browser.";

        return;

    }

    results.textContent = "Finding nearby hospitals...";

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const userLat = position.coords.latitude;

            const userLon = position.coords.longitude;

            const hospitals = await getHospitals();

            const nearby = hospitals

                .filter(hospital =>
                    typeof hospital.latitude === "number" &&
                    typeof hospital.longitude === "number"
                )

                .map(hospital => ({

                    ...hospital,

                    distance: calculateDistance(
                        userLat,
                        userLon,
                        hospital.latitude,
                        hospital.longitude
                    )

                }))

                .sort((a, b) => a.distance - b.distance);

            displayHospitals(nearby);

            const cards = results.querySelectorAll(".hospital-card");

            nearby.forEach((hospital, index) => {

                const distance = document.createElement("p");

                distance.textContent =
                    "Distance: " +
                    hospital.distance.toFixed(2) +
                    " km";

                cards[index].appendChild(distance);

            });

        },

        (error) => {

            console.error(error);

            if (error.code === 1) {

                results.textContent =
                    "Location permission denied. Please allow location access.";

            } else {

                results.textContent =
                    "Unable to get your location. Try again.";

            }

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }

    );

};