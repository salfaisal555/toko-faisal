import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";
import { Printer, ArrowLeft } from "react-bootstrap-icons";

const TransaksiCetak = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { data, dates } = location.state || {
    data: [],
    dates: { start: "", end: "" },
  };

  // Kita HAPUS semua useEffect dan state isPrinting
  // window.print() akan kita panggil dari tombol saja agar lebih terkontrol

  const formatDate = (dateString) => {
    if (!dateString) return "Semua Tanggal";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const totalPendapatan = data.reduce(
    (sum, item) => sum + parseFloat(item.total_harga),
    0
  );

  return (
    <div className="print-container container my-5">
      {/* Kita pastikan class "no-print" ada di sini */}
      <div className="d-flex justify-content-between align-items-center mb-4 no-print">
        <h3>Pratinjau Cetak</h3>
        <div>
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            className="me-2"
          >
            <ArrowLeft className="me-2" /> Kembali
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer className="me-2" /> Cetak Sekarang
          </Button>
        </div>
      </div>

      <div className="text-center mb-5">
        <h1 className="h3">Laporan Penjualan</h1>
        <p className="lead">Toko Faisal</p>
        <p className="text-muted">
          Periode: {formatDate(dates.start)} - {formatDate(dates.end)}
        </p>
      </div>

      <table className="table table-bordered table-print">
        {/* ... isi tabel ... */}
        <thead className="table-light">
          <tr>
            <th>No</th>
            <th>Tanggal</th>
            <th>Nama Pembeli</th>
            <th>Nama Barang</th>
            <th className="text-end">Jumlah</th>
            <th className="text-end">Total Harga</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => (
              <tr key={item.id_transaksi}>
                <td>{index + 1}</td>
                <td>
                  {new Date(item.tanggal).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td>{item.nama_pembeli}</td>
                <td>{item.nama_barang}</td>
                <td className="text-end">{item.jumlah}</td>
                <td className="text-end">
                  Rp {new Intl.NumberFormat("id-ID").format(item.total_harga)}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center p-4">
                Tidak ada data untuk periode ini.
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr className="table-light fw-bold">
            <td colSpan="5" className="text-end">
              Total Pendapatan
            </td>
            <td className="text-end">
              Rp {new Intl.NumberFormat("id-ID").format(totalPendapatan)}
            </td>
          </tr>
        </tfoot>
      </table>

      <div className="text-end mt-5">
        <p>
          Surabaya,{" "}
          {new Date().toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </p>
        <br />
        <br />
        <p>( Faisal )</p>
      </div>
    </div>
  );
};

export default TransaksiCetak;
