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

const Barang = () => {
  const [barang, setBarang] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
  });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nama_barang: "",
    harga: "",
    stok: "",
  });
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    try {
      const response = await axios.get(
        "http://localhost/project-penjualan/api/barang.php"
      );
      setBarang(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ nama_barang: "", harga: "", stok: "" });
    setEditId(null);
  };

  const handleShowCreateModal = () => {
    setEditId(null);
    setFormData({ nama_barang: "", harga: "", stok: "" });
    setShowModal(true);
  };

  const handleShowEditModal = (item) => {
    setEditId(item.id_barang);
    setFormData({
      nama_barang: item.nama_barang,
      harga: item.harga,
      stok: item.stok,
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
      ? `http://localhost/project-penjualan/api/barang.php?id=${editId}`
      : "http://localhost/project-penjualan/api/barang.php";
    const method = editId ? "put" : "post";

    try {
      await axios[method](url, formData);
      handleCloseModal();
      fetchData();

      MySwal.fire({
        icon: "success",
        title: editId ? "Berhasil Diubah!" : "Berhasil Ditambahkan!",
        text: `Data barang telah ${editId ? "diperbarui" : "disimpan"}.`,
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
            `http://localhost/project-penjualan/api/barang.php?id=${id}`
          );
          fetchData();

          MySwal.fire({
            icon: "success",
            title: "Dihapus!",
            text: "Barang berhasil dihapus.",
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

  const sortedAndFilteredBarang = useMemo(() => {
    let sortableItems = [...barang].filter((item) =>
      item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const isNumeric =
          sortConfig.key === "harga" || sortConfig.key === "stok";
        const valA = isNumeric
          ? parseFloat(a[sortConfig.key])
          : a[sortConfig.key];
        const valB = isNumeric
          ? parseFloat(b[sortConfig.key])
          : b[sortConfig.key];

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
  }, [barang, searchTerm, sortConfig]);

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
        <h2>Manajemen Barang</h2>
        <Button variant="primary" onClick={handleShowCreateModal}>
          <Plus size={20} className="me-2" />
          Tambah Barang
        </Button>
      </div>

      <div className="card" style={{ border: "none", borderRadius: "12px" }}>
        <div className="card-body">
          <input
            type="text"
            className="form-control"
            placeholder="Cari nama barang..."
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
                onClick={() => requestSort("nama_barang")}
              >
                Nama Barang {getSortIcon("nama_barang")}
              </th>
              <th
                className="text-end sortable-header text-no-wrap"
                onClick={() => requestSort("harga")}
              >
                Harga {getSortIcon("harga")}
              </th>
              <th
                className="text-end sortable-header"
                onClick={() => requestSort("stok")}
              >
                Stok {getSortIcon("stok")}
              </th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortedAndFilteredBarang.length > 0 ? (
              sortedAndFilteredBarang.map((item, index) => (
                <tr key={item.id_barang}>
                  <td>{index + 1}</td>
                  <td>{item.nama_barang}</td>
                  <td className="text-end text-no-wrap">
                    Rp {new Intl.NumberFormat("id-ID").format(item.harga)}
                  </td>
                  <td className="text-end">{item.stok}</td>
                  <td className="text-center">
                    <button
                      className="action-button edit"
                      onClick={() => handleShowEditModal(item)}
                    >
                      <PencilSquare size={18} />
                    </button>
                    <button
                      className="action-button delete"
                      onClick={() => handleDelete(item.id_barang)}
                    >
                      <Trash3 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center p-5">
                  Barang tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editId ? "Edit Barang" : "Tambah Barang Baru"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nama Barang</Form.Label>
              <Form.Control
                type="text"
                name="nama_barang"
                value={formData.nama_barang}
                onChange={handleInputChange}
                required
                autoFocus
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Harga</Form.Label>
              <Form.Control
                type="number"
                name="harga"
                value={formData.harga}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Stok</Form.Label>
              <Form.Control
                type="number"
                name="stok"
                value={formData.stok}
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

export default Barang;
