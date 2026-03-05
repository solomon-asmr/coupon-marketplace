// frontend/src/App.jsx

import { useState } from "react";
import AdminPage from "./AdminPage";
import CustomerPage from "./CustomerPage";

// ============================================
// MAIN APP — Simple page switcher
// ============================================
// We use a simple state-based "router" instead of react-router
// because the task says "minimal" — no need for a routing library.
//
// The user clicks "Admin Mode" or "Customer Mode" and the
// corresponding page component renders.

function App() {
  // Which page are we showing? 'customer' or 'admin'
  const [page, setPage] = useState("customer");

  return (
    <div>
      {/* ---- Navigation Bar ---- */}
      <nav
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "10px",
          padding: "15px",
          backgroundColor: "#343a40",
        }}
      >
        <button
          onClick={() => setPage("customer")}
          style={{
            padding: "10px 20px",
            backgroundColor: page === "customer" ? "#007bff" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Customer Mode
        </button>
        <button
          onClick={() => setPage("admin")}
          style={{
            padding: "10px 20px",
            backgroundColor: page === "admin" ? "#007bff" : "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Admin Mode
        </button>
      </nav>

      {/* ---- Page Content ---- */}
      {/* This is called "conditional rendering" — 
          show one component OR the other based on state */}
      {page === "admin" ? <AdminPage /> : <CustomerPage />}
    </div>
  );
}

export default App;
