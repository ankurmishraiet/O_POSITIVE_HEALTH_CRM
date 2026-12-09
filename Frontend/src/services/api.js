// // const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// // // Temporary: until the Login page is built, log in as the demo doctor from the seed data.
// // async function getToken() {
// //   const saved = localStorage.getItem("token");
// //   if (saved) return saved;

// //   const res = await fetch(API_URL + "/auth/login", {
// //     method: "POST",
// //     headers: { "Content-Type": "application/json" },
// //     body: JSON.stringify({ email: "rohan@medicore.ai", password: "doctor123" }),
// //   });
// //   const data = await res.json();
// //   if (!res.ok) throw new Error(data.message);

// //   localStorage.setItem("token", data.token);
// //   return data.token;
// // }

// // // Every service file calls the backend through this one function
// // export async function request(path, options = {}) {
// //   try {
// //     const token = await getToken();
// //     const res = await fetch(API_URL + path, {
// //       ...options,
// //       headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
// //     });
// //     const data = await res.json();

// //     if (!res.ok) {
// //       // Token expired or wrong: remove it so the next call logs in again
// //       if (res.status === 401) localStorage.removeItem("token");
// //       throw new Error(data.message || "Something went wrong");
// //     }
// //     return data;
// //   } catch (error) {
// //     if (error instanceof TypeError) {
// //       throw new Error("Cannot reach the server. Start the backend and try again.", { cause: error });
// //     }
// //     throw error;
// //   }
// // }






















// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// // Temporary: until the Login page is built, log in as the demo doctor from the seed data.
// async function getToken() {
//   const saved = localStorage.getItem("token");
//   if (saved) return saved;

//   const res = await fetch(API_URL + "/auth/login", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ email: "rohan@medicore.ai", password: "doctor123" }),
//   });
//   const data = await res.json();
//   if (!res.ok) throw new Error(data.message);

//   localStorage.setItem("token", data.token);
//   return data.token;
// }

// // Every service file calls the backend through this one function
// export async function request(path, options = {}) {
//   try {
//     const token = await getToken();

//     // Always send the login token.
//     const headers = { Authorization: "Bearer " + token };

//     // Say "this is JSON" only for normal requests.
//     // When we send a file (FormData), the browser must set this header itself.
//     if (!(options.body instanceof FormData)) {
//       headers["Content-Type"] = "application/json";
//     }

//     const res = await fetch(API_URL + path, {
//       ...options,
//       headers: headers,
//     });
//     const data = await res.json();

//     if (!res.ok) {
//       // Token expired or wrong: remove it so the next call logs in again
//       if (res.status === 401) localStorage.removeItem("token");
//       throw new Error(data.message || "Something went wrong");
//     }
//     return data;
//   } catch (error) {
//     if (error instanceof TypeError) {
//       throw new Error("Cannot reach the server. Start the backend and try again.", { cause: error });
//     }
//     throw error;
//   }
// }












const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Every service file calls the backend through this one function
export async function request(path, options = {}) {
  try {
    const token = localStorage.getItem("token");

    const headers = {};
    if (token) headers.Authorization = "Bearer " + token;

    // When we send a file (FormData), the browser must set Content-Type itself.
    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(API_URL + path, { ...options, headers });
    const data = await res.json();

    if (!res.ok) {
      // Session expired: clear it and go to login.
      // Only when a token existed, so a wrong password on the login form just shows an error.
      if (res.status === 401 && token) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
      throw new Error(data.message || "Something went wrong");
    }
    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Cannot reach the server. Start the backend and try again.", { cause: error });
    }
    throw error;
  }
}