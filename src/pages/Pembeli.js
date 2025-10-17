import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Modal, Button, Form } from "react-bootstrap";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  Plus,
  PencilSquare,
  Trash3,
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
} from "react-bootstrap-icons";

const MySwal = withReactContent(Swal);

const Pembeli = () => {
  const [pembeli, setPembeli] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
  });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nama_pembeli: "",
    alamat: "",
  });
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    try {
      // Ganti endpoint ke pembeli.php
      const response = await axios.get(
        "http://localhost/project-penjualan/api/pembeli.php"
      );
      setPembeli(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ nama_pembeli: "", alamat: "" });
    setEditId(null);
  };

  const handleShowCreateModal = () => {
    setEditId(null);
    setFormData({ nama_pembeli: "", alamat: "" });
    setShowModal(true);
  };

  const handleShowEditModal = (item) => {
    setEditId(item.id_pembeli);
    setFormData({
      nama_pembeli: item.nama_pembeli,
      alamat: item.alamat,
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editId
      ? `http://localhost/project-penjualan/api/pembeli.php?id=${editId}`
      : "http://localhost/project-penjualan/api/pembeli.php";
    const method = editId ? "put" : "post";

    try {
      await axios[method](url, formData);
      handleCloseModal();
      fetchData();

      MySwal.fire({
        icon: "success",
        title: editId ? "Berhasil Diubah!" : "Berhasil Ditambahkan!",
        text: `Data pembeli telah ${editId ? "diperbarui" : "disimpan"}.`,
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error submitting data:", error);
      MySwal.fire({
        icon: "error",
        title: "Gagal!",
        text: "Terjadi kesalahan saat menyimpan data.",
      });
    }
  };

  const handleDelete = (id) => {
    MySwal.fire({
      title: "Anda Yakin?",
      text: "Data yang dihapus tidak dapat dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4F46E5",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `http://localhost/project-penjualan/api/pembeli.php?id=${id}`
          );
          fetchData();

          MySwal.fire({
            icon: "success",
            title: "Dihapus!",
            text: "Data pembeli berhasil dihapus.",
            timer: 2000,
            showConfirmButton: false,
          });
        } catch (error) {
          console.error("Error deleting data:", error);
          MySwal.fire({
            icon: "error",
            title: "Gagal!",
            text: "Terjadi kesalahan saat menghapus data.",
          });
        }
      }
    });
  };

  const sortedAndFilteredPembeli = useMemo(() => {
    let sortableItems = [...pembeli].filter((item) =>
      item.nama_pembeli.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [pembeli, searchTerm, sortConfig]);

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowDownUp size={14} className="ms-2 text-muted" />;
    }
    if (sortConfig.direction === "ascending") {
      return <ArrowUp size={14} className="ms-2" />;
    }
    return <ArrowDown size={14} className="ms-2" />;
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center page-header no-print">
        <h2>Manajemen Pembeli</h2>
        <Button variant="primary" onClick={handleShowCreateModal}>
          <Plus size={20} className="me-2" />
          Tambah Pembeli
        </Button>
      </div>

      <div className="card" style={{ border: "none", borderRadius: "12px" }}>
        <div className="card-body">
          <input
            type="text"
            className="form-control"
            placeholder="Cari nama pembeli..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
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
                onClick={() => requestSort("alamat")}
              >
                Alamat {getSortIcon("alamat")}
              </th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortedAndFilteredPembeli.length > 0 ? (
              sortedAndFilteredPembeli.map((item, index) => (
                <tr key={item.id_pembeli}>
                  <td>{index + 1}</td>
                  <td>{item.nama_pembeli}</td>
                  <td>{item.alamat}</td>
                  <td className="text-center">
                    <button
                      className="action-button edit"
                      onClick={() => handleShowEditModal(item)}
                    >
                      <PencilSquare size={18} />
                    </button>
                    <button
                      className="action-button delete"
                      onClick={() => handleDelete(item.id_pembeli)}
                    >
                      <Trash3 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center p-5">
                  Pembeli tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editId ? "Edit Pembeli" : "Tambah Pembeli Baru"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nama Pembeli</Form.Label>
              <Form.Control
                type="text"
                name="nama_pembeli"
                value={formData.nama_pembeli}
                onChange={handleInputChange}
                required
                autoFocus
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Alamat</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="alamat"
                value={formData.alamat}
                onChange={handleInputChange}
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

export default Pembeli;
