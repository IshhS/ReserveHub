// ... existing code ...

// Function to fetch and display the user's posts
async function loadMyListings(username) {
    try {
        // Correct the API endpoint URL
        const res = await fetch(`/api/user-listings?username=${username}`);
        const data = await res.json();

        const approvedTab = document.getElementById("approvedTab");
        const pendingTab = document.getElementById("pendingTab");
        const rejectedTab = document.getElementById("rejectedTab");

        // ... existing code ...