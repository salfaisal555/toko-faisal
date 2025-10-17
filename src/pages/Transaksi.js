import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  Plus,
  Trash3,
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
  Printer,
} from "react-bootstrap-icons";

const MySwal = withReactContent(Swal);

const Transaksi = () => {
  const [transaksi, setTransaksi] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    key: "tanggal",
    direction: "descending",
  });
  const [showModal, setShowModal] = useState(false);
  const [pembeliList, setPembeliList] = useState([]);
  const [barangList, setBarangList] = useState([]);
  const [formData, setFormData] = useState({
    id_pembeli: "",
    id_barang: "",
    jumlah: "",
  });
  const [filterDates, setFilterDates] = useState({
    start: "",
    end: "",
  });

  const fetchData = async (startDate = "", endDate = "") => {
    try {
      let url = "http://localhost/project-penjualan/api/transaksi.php";
      if (startDate && endDate) {
        url += `?start_date=${startDate}&end_date=${endDate}`;
      }
      const transaksiRes = await axios.get(url);
      setTransaksi(transaksiRes.data);

      if (pembeliList.length === 0 || barangList.length === 0) {
        const [pembeliRes, barangRes] = await Promise.all([
          axios.get("http://localhost/project-penjualan/api/pembeli.php"),
          axios.get("http://localhost/project-penjualan/api/barang.php"),
        ]);
        setPembeliList(pembeliRes.data);
        setBarangList(barangRes.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ id_pembeli: "", id_barang: "", jumlah: "" });
  };

  const handleShowModal = () => setShowModal(true);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost/project-penjualan/api/transaksi.php",
        formData
      );
      handleCloseModal();
      // Fetch ulang data sesuai filter yang aktif setelah menambah transaksi
      fetchData(filterDates.start, filterDates.end);
      MySwal.fire({
        icon: "success",
        title: "Transaksi Berhasil!",
        text: "Transaksi baru telah berhasil disimpan.",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error submitting data:", error);
      MySwal.fire({
        icon: "error",
        title: "Gagal!",
        text:
          error.response?.data?.message ||
          "Terjadi kesalahan saat menyimpan transaksi.",
      });
    }
  };

  const handleDelete = (id) => {
    MySwal.fire({
      title: "Anda Yakin?",
      text: "Membatalkan transaksi akan mengembalikan stok barang.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4F46E5",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, batalkan!",
      cancelButtonText: "Tidak",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `http://localhost/project-penjualan/api/transaksi.php?id=${id}`
          );
          // Fetch ulang data sesuai filter yang aktif setelah menghapus
          fetchData(filterDates.start, filterDates.end);
          MySwal.fire({
            icon: "success",
            title: "Dibatalkan!",
            text: "Transaksi berhasil dibatalkan dan stok dikembalikan.",
            timer: 2000,
            showConfirmButton: false,
          });
        } catch (error) {
          console.error("Error deleting data:", error);
          MySwal.fire({
            icon: "error",
            title: "Gagal!",
            text: "Terjadi kesalahan saat membatalkan transaksi.",
          });
        }
      }
    });
  };

  const sortedTransaksi = useMemo(() => {
    let sortableItems = [...transaksi];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        if (valA < valB) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (valA > valB) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [transaksi, sortConfig]);

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key)
      return <ArrowDownUp size={14} className="ms-2 text-muted" />;
    if (sortConfig.direction === "ascending")
      return <ArrowUp size={14} className="ms-2" />;
    return <ArrowDown size={14} className="ms-2" />;
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFilterDates({ ...filterDates, [name]: value });
  };

  const handleFilter = () => {
    if (filterDates.start && filterDates.end) {
      fetchData(filterDates.start, filterDates.end);
    } else {
      MySwal.fire({
        icon: "warning",
        title: "Tanggal Tidak Lengkap",
        text: "Harap pilih tanggal mulai dan tanggal selesai.",
      });
    }
  };

  const handleResetFilter = () => {
    setFilterDates({ start: "", end: "" });
    fetchData();
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center page-header no-print">
        <h2>Riwayat Transaksi</h2>
        <Button variant="primary" onClick={handleShowModal}>
          <Plus size={20} className="me-2" />
          Tambah Transaksi
        </Button>
      </div>

      <div className="card" style={{ border: "none", borderRadius: "12px" }}>
        <div className="card-body">
          <Row className="align-items-end g-3">
            <Col md={3}>
              <Form.Group>
                <Form.Label>Dari Tanggal</Form.Label>
                <Form.Control
                  type="date"
                  name="start"
                  value={filterDates.start}
                  onChange={handleDateChange}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Sampai Tanggal</Form.Label>
                <Form.Control
                  type="date"
                  name="end"
                  value={filterDates.end}
                  onChange={handleDateChange}
                />
              </Form.Group>
            </Col>
            <Col md={6} className="d-flex">
              <Button
                variant="primary"
                onClick={handleFilter}
                className="w-100 me-2"
              >
                Filter
              </Button>
              <Button
                variant="secondary"
                onClick={handleResetFilter}
                className="w-100 me-2"
              >
                Reset
              </Button>
              <Link
                to="/transaksi/cetak"
                state={{ data: sortedTransaksi, dates: filterDates }}
                className={`w-100 btn btn-success text-no-wrap ${
                  !filterDates.start ||
                  !filterDates.end ||
                  sortedTransaksi.length === 0
                    ? "disabled"
                    : ""
                }`}
              >
                <Printer className="me-2" /> Cetak
              </Link>
            </Col>
          </Row>
        </div>
      </div>

      <div className="table-responsive mt-3">
        <table className="table table-custom">
          <thead>
            <tr>
              <th>No</th>
              <th
                className="sortable-header"
                onClick={() => requestSort("nama_pembeli")}
              >
                Nama Pembeli {getSortIcon("nama_pembeli")}
              </th>
              <th
                className="sortable-header"
                onClick={() => requestSort("nama_barang")}
              >
                Nama Barang {getSortIcon("nama_barang")}
              </th>
              <th
                className="text-end sortable-header"
                onClick={() => requestSort("jumlah")}
              >
                Jumlah {getSortIcon("jumlah")}
              </th>
              <th
                className="text-end sortable-header text-no-wrap"
                onClick={() => requestSort("total_harga")}
              >
                Total Harga {getSortIcon("total_harga")}
              </th>
              <th
                className="sortable-header"
                onClick={() => requestSort("tanggal")}
              >
                Tanggal {getSortIcon("tanggal")}
              </th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortedTransaksi.length > 0 ? (
              sortedTransaksi.map((item, index) => (
                <tr key={item.id_transaksi}>
                  <td>{index + 1}</td>
                  <td>{item.nama_pembeli}</td>
                  <td>{item.nama_barang}</td>
                  <td className="text-end">{item.jumlah}</td>
                  <td className="text-end text-no-wrap">
                    Rp {new Intl.NumberFormat("id-ID").format(item.total_harga)}
                  </td>
                  <td>
                    {new Date(item.tanggal).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="text-center">
                    <button
                      className="action-button delete"
                      onClick={() => handleDelete(item.id_transaksi)}
                    >
                      <Trash3 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center p-5">
                  Tidak ada transaksi pada rentang tanggal ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Tambah Transaksi Baru</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nama Pembeli</Form.Label>
              <Form.Select
                name="id_pembeli"
                value={formData.id_pembeli}
                onChange={handleInputChange}
                required
              >
                <option value="">Pilih Pembeli</option>
                {pembeliList.map((p) => (
                  <option key={p.id_pembeli} value={p.id_pembeli}>
                    {p.nama_pembeli}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nama Barang</Form.Label>
              <Form.Select
                name="id_barang"
                value={formData.id_barang}
                onChange={handleInputChange}
                required
              >
                <option value="">Pilih Barang</option>
                {barangList.map((b) => (
                  <option key={b.id_barang} value={b.id_barang}>
                    {b.nama_barang} (Stok: {b.stok})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Jumlah Beli</Form.Label>
              <Form.Control
                type="number"
                name="jumlah"
                min="1"
                value={formData.jumlah}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <div className="text-end">
              <Button
                variant="secondary"
                onClick={handleCloseModal}
                className="me-2"
              >
                Batal
              </Button>
              <Button variant="primary" type="submit">
                Simpan
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Transaksi;
