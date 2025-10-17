import React from "react";
import { Link, NavLink } from "react-router-dom";

// 1. Impor logo dari folder assets
import logo from "../assets/logo.png";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white no-print">
      <div className="container">
        {/* 2. Modifikasi bagian ini */}
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img
            src={logo}
            alt="Logo Toko Faisal"
            width="30"
            height="30"
            className="d-inline-block align-top me-2"
          />
          <span className="navbar-brand-matcha">Toko Faisal</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">
                Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/barang">
                Barang
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/pembeli">
                Pembeli
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/transaksi">
                Transaksi
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
