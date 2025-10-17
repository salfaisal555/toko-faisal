import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";

// Import komponen Navbar
import Navbar from "./components/Navbar";

// Import komponen Halaman (Pages)
import Dashboard from "./pages/Dashboard";
import Barang from "./pages/Barang";
import Pembeli from "./pages/Pembeli";
import Transaksi from "./pages/Transaksi";
import TransaksiCetak from "./pages/TransaksiCetak"; // Import komponen baru

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <div className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/barang" element={<Barang />} />
            <Route path="/pembeli" element={<Pembeli />} />
            <Route path="/transaksi" element={<Transaksi />} />
            <Route path="/transaksi/cetak" element={<TransaksiCetak />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
