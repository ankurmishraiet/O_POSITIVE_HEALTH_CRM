// src/App.jsx
// BrowserRouter makes URL routing work. AppRoutes decides which page to show.

import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}