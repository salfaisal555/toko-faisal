import React, { useState, useEffect } from "react";
import axios from "axios";
import { Collection, Wallet2, StarFill } from "react-bootstrap-icons";

import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    total_transaksi: 0,
    total_pendapatan: 0,
    barang_terlaris: { nama_barang: "-", total_terjual: 0 },
    penjualan_harian: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          "http://localhost/project-penjualan/api/dashboard.php"
        );
        setDashboardData({
          total_transaksi: response.data.total_transaksi || 0,
          total_pendapatan: response.data.total_pendapatan || 0,
          barang_terlaris: response.data.barang_terlaris || {
            nama_barang: "N/A",
            total_terjual: 0,
          },
          penjualan_harian: response.data.penjualan_harian || [],
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const chartData = {
    labels: dashboardData.penjualan_harian.map((d) =>
      new Date(d.tanggal).toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
      })
    ),
    datasets: [
      {
        label: "Pendapatan Harian",
        data: dashboardData.penjualan_harian.map((d) => d.total),
        fill: false,
        backgroundColor: "#4F46E5",
        borderColor: "#4F46E5",
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Grafik Pendapatan 7 Hari Terakhir",
      },
    },
  };

  return (
    <div className="container mt-4">
      <div className="page-header no-print">
        <h2>Dashboard</h2>
        <p className="text-muted">Ringkasan aktivitas penjualan Anda.</p>
      </div>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="stat-card h-100">
            <div className="icon-container bg-primary-light">
              <Collection />
            </div>
            <div className="stat-text-content">
              <p className="stat-title">Total Transaksi</p>
              <h3 className="stat-value">
                {loading ? "..." : dashboardData.total_transaksi}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card h-100">
            <div className="icon-container bg-success-light">
              <Wallet2 />
            </div>
            <div className="stat-text-content">
              <p className="stat-title">Total Pendapatan</p>
              <h3 className="stat-value">
                {loading
                  ? "..."
                  : `Rp ${new Intl.NumberFormat("id-ID").format(
                      dashboardData.total_pendapatan
                    )}`}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card h-100">
            <div className="icon-container bg-warning-light">
              <StarFill />
            </div>
            <div className="stat-text-content">
              <p className="stat-title">Barang Terlaris</p>
              <h3 className="stat-value long-text">
                {loading ? "..." : dashboardData.barang_terlaris.nama_barang}
              </h3>
              <small className="text-muted">
                {loading
                  ? ""
                  : `Terjual: ${dashboardData.barang_terlaris.total_terjual} unit`}
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-12">
          <div
            className="card"
            style={{ border: "none", borderRadius: "12px" }}
          >
            <div className="card-body">
              {loading ? (
                <p>Memuat data grafik...</p>
              ) : (
                <Line options={chartOptions} data={chartData} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
