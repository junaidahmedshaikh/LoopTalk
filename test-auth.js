// Simple test script to verify authentication
const fetch = require("node-fetch");

async function testAuth() {
  try {
    console.log("Testing authentication...");

    // First, try to register a test user
    console.log("1. Testing registration...");
    const registerResponse = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        avatarUrl: "/default-avatar.png",
      }),
    });

    const registerData = await registerResponse.json();
    console.log("Registration response:", registerData);

    if (registerData.success) {
      console.log("✅ Registration successful");

      // Now test login
      console.log("2. Testing login...");
      const loginResponse = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
        }),
      });

      const loginData = await loginResponse.json();
      console.log("Login response:", loginData);

      if (loginData.message === "Login Successful") {
        console.log("✅ Login successful");

        // Extract cookies from login response
        const cookies = loginResponse.headers.get("set-cookie");
        console.log("Cookies received:", cookies);

        // Now test the conversations endpoint
        console.log("3. Testing conversations endpoint...");
        const conversationsResponse = await fetch(
          "http://localhost:3000/conversations",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Cookie: cookies || "",
            },
          }
        );

        console.log(
          "Conversations response status:",
          conversationsResponse.status
        );
        const conversationsData = await conversationsResponse.json();
        console.log("Conversations response:", conversationsData);

        if (conversationsResponse.status === 200) {
          console.log("✅ Conversations endpoint working");
        } else {
          console.log("❌ Conversations endpoint failed");
        }
      } else {
        console.log("❌ Login failed");
      }
    } else {
      console.log("❌ Registration failed");
    }
  } catch (error) {
    console.error("Test error:", error.message);
  }
}

testAuth();
