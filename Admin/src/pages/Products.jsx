import { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Link } from 'react-router-dom';
import { userRequest } from "../requestMethods";
import { 
  FaTrash, FaEdit, FaPlus, FaSearch, FaBox, 
  FaCheckCircle, FaExclamationTriangle, FaTag, 
  FaFileCsv, FaFilePdf, FaSync, FaExclamationCircle 
} from 'react-icons/fa';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'inStock' | 'outOfStock'
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });
  const [notification, setNotification] = useState(null);

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Fetch all products
  const getProducts = async () => {
    try {
      setLoading(true);
      const res = await userRequest.get("/products");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setProducts(list);
    } catch (error) {
      console.error("Error fetching products:", error);
      showNotice("Could not load products.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  // Delete a product
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await userRequest.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((item) => item._id !== id));
      showNotice("Product deleted from catalog.");
    } catch (error) {
      console.error("Error deleting product:", error);
      showNotice("Failed to delete product.", "error");
    }
  };

  // Filter products based on search term and stock tab
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.desc?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'inStock' && product.inStock) ||
      (stockFilter === 'outOfStock' && !product.inStock);

    return matchesSearch && matchesStock;
  });

  // Export filtered products to CSV
  const handleExportCSV = () => {
    if (filteredProducts.length === 0) {
      showNotice("No products to export.", "error");
      return;
    }

    const headers = ["ID", "Title", "Category", "Price (KES)", "Stock Status", "Description"];
    const rows = filteredProducts.map((p) => [
      p._id,
      `"${(p.title || "").replace(/"/g, '""')}"`,
      `"${(p.category || "").replace(/"/g, '""')}"`,
      p.originalPrice || 0,
      p.inStock ? "In Stock" : "Out of Stock",
      `"${(p.desc || "").replace(/"/g, '""')}"`
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `dubois_catalog_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotice("Catalog exported to CSV.");
  };

  // Export branded PDF Catalog (opens Save as PDF / Print window)
  const handleExportPDF = () => {
    if (filteredProducts.length === 0) {
      showNotice("No products to export.", "error");
      return;
    }

    const escapeHtml = (str = "") =>
      String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const today = new Date().toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    const rowsHtml = filteredProducts
      .map((p, index) => {
        const imgSrc = Array.isArray(p.img) ? p.img[0] : p.img;
        return `
          <tr>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-size:12px;color:#666;">${index + 1}</td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;">
              ${
                imgSrc
                  ? `<img src="${escapeHtml(imgSrc)}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:3px;border:1px solid #ddd;" />`
                  : `<div style="width:44px;height:44px;background:#023020;color:#D4AF37;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:12px;border-radius:3px;">DB</div>`
              }
            </td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;">
              <div style="font-weight:700;color:#023020;font-size:13px;">${escapeHtml(p.title)}</div>
              ${
                p.category
                  ? `<span style="display:inline-block;margin-top:3px;padding:2px 6px;background:#023020;color:#D4AF37;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">${escapeHtml(p.category)}</span>`
                  : ""
              }
            </td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-size:11px;color:#444;max-width:240px;">
              ${escapeHtml(p.desc || "—")}
            </td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#023020;font-size:13px;white-space:nowrap;">
              KES ${(p.originalPrice || 0).toLocaleString()}
            </td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;white-space:nowrap;">
              <span style="padding:3px 8px;font-size:10px;font-weight:700;text-transform:uppercase;border-radius:2px;${
                p.inStock
                  ? "background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;"
                  : "background:#fef2f2;color:#991b1b;border:1px solid #fecaca;"
              }">
                ${p.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </td>
          </tr>
        `;
      })
      .join("");

    const printWindow = window.open("", "_blank", "width=1000,height=750");
    if (!printWindow) {
      showNotice("Please allow pop-ups to export the PDF catalog.", "error");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Dubois Beauty — Product Catalog (${today})</title>
          <style>
            @page { size: A4; margin: 14mm; }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #023020; margin: 0; padding: 0; }
            .header { background: #023020; color: #ffffff; padding: 24px 28px; border-bottom: 4px solid #D4AF37; display: flex; justify-content: space-between; align-items: center; }
            .brand { font-family: Georgia, serif; font-size: 26px; font-weight: bold; color: #D4AF37; margin: 0; }
            .subtitle { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: rgba(255,255,255,0.8); margin-top: 4px; }
            .meta { text-align: right; font-size: 11px; color: #D4AF37; line-height: 1.6; }
            table { width: 100%; border-collapse: collapse; margin-top: 18px; }
            th { background: #023020; color: #D4AF37; text-align: left; padding: 10px; font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; }
            tr { page-break-inside: avoid; }
            .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 10px; color: #666; display: flex; justify-content: space-between; }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="brand">DUBOIS BEAUTY</h1>
              <div class="subtitle">Official Product Catalog</div>
            </div>
            <div class="meta">
              <div>Generated: ${today}</div>
              <div>Total Items: ${filteredProducts.length}</div>
              <div>Nairobi, Kenya • +254 727 632051</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Product</th>
                <th>Description</th>
                <th>Price</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            <span>Dubois Beauty Kenya • Nairobi CBD, Near Manchester Coach</span>
            <span>Prices listed in Kenyan Shillings (KES)</span>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 400);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showNotice("PDF catalog ready — choose 'Save as PDF' in the print dialog.");
  };

  const columns = [
    {
      field: "_id",
      headerName: "ID",
      width: 95,
      renderCell: (params) => (
        <span className="text-xs font-mono text-[#023020]/50">
          #{params.value?.slice(-6).toUpperCase()}
        </span>
      )
    },
    {
      field: "product",
      headerName: "Product",
      flex: 1.3,
      minWidth: 260,
      renderCell: (params) => {
        const imgSrc = Array.isArray(params.row.img) ? params.row.img[0] : params.row.img;
        return (
          <div className="flex items-center space-x-3.5 py-1.5">
            {imgSrc ? (
              <img
                className="h-12 w-12 rounded-sm object-cover border border-[#023020]/15 shrink-0"
                src={imgSrc}
                alt={params.row.title}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="h-12 w-12 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center text-xs font-serif font-bold shrink-0">
                DB
              </div>
            )}
            <div className="min-w-0">
              <div className="font-bold text-[#023020] truncate">{params.row.title}</div>
              {params.row.category && (
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] bg-[#023020] px-2 py-0.5 rounded-sm mt-0.5">
                  {params.row.category}
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      field: "desc",
      headerName: "Description",
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <div className="text-xs text-[#023020]/70 line-clamp-2 leading-relaxed">
          {params.row.desc || "—"}
        </div>
      )
    },
    {
      field: "originalPrice",
      headerName: "Price",
      width: 130,
      renderCell: (params) => (
        <span className="font-bold text-[#023020]">
          KES {(params.row.originalPrice || 0).toLocaleString()}
        </span>
      )
    },
    {
      field: "inStock",
      headerName: "Stock",
      width: 135,
      renderCell: (params) => (
        <span
          className={`px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${
            params.row.inStock
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {params.row.inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 140,
      sortable: false,
      renderCell: (params) => (
        <div className="flex items-center space-x-2">
          <Link to={`/product/${params.row._id}`}>
            <button
              title="Edit Product"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#023020] text-[#D4AF37] rounded-sm hover:bg-[#05402a] transition-colors text-xs font-bold uppercase tracking-wider"
            >
              <FaEdit size={11} />
              <span>Edit</span>
            </button>
          </Link>
          <button
            onClick={() => handleDelete(params.row._id, params.row.title)}
            title="Delete Product"
            className="p-2 bg-red-50 text-red-700 rounded-sm hover:bg-red-700 hover:text-white transition-colors"
          >
            <FaTrash size={12} />
          </button>
        </div>
      ),
    },
  ];

  // Calculate statistics
  const totalProducts = products.length;
  const inStockProducts = products.filter((product) => product.inStock).length;
  const outOfStockProducts = totalProducts - inStockProducts;
  const averagePrice =
    products.length > 0
      ? Math.round(
          products.reduce((sum, product) => sum + (product.originalPrice || 0), 0) /
            products.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 w-full relative">
      {/* Custom Built-In Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-sm shadow-2xl border text-xs font-bold uppercase tracking-wider transition-all ${
            notification.type === "error"
              ? "bg-red-900 text-white border-red-400"
              : "bg-[#023020] text-[#D4AF37] border-[#D4AF37]"
          }`}
        >
          {notification.type === "error" ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{notification.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Admin Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              Product Catalog
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Manage your skincare products, pricing, and stock availability.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={getProducts}
              className="inline-flex items-center px-4 py-3 border border-[#023020]/20 bg-white text-[#023020] rounded-sm text-xs font-bold uppercase tracking-wider hover:border-[#023020] transition-all"
            >
              <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link to="/newproduct">
              <button className="inline-flex items-center space-x-2 px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm hover:bg-[#05402a] transition-all text-xs font-bold uppercase tracking-wider shadow-md">
                <FaPlus size={12} />
                <span>Add New Product</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Total Products</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{totalProducts}</p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaBox />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">In Stock</p>
              <p className="text-3xl font-serif font-bold text-emerald-800 mt-1">{inStockProducts}</p>
            </div>
            <div className="w-11 h-11 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-sm flex items-center justify-center">
              <FaCheckCircle />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Out of Stock</p>
              <p className="text-3xl font-serif font-bold text-red-800 mt-1">{outOfStockProducts}</p>
            </div>
            <div className="w-11 h-11 bg-red-50 text-red-700 border border-red-200 rounded-sm flex items-center justify-center">
              <FaExclamationTriangle />
            </div>
          </div>

          <div className="bg-[#023020] rounded-sm shadow-md p-6 border border-[#D4AF37]/40 flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]/80">Average Price</p>
              <p className="text-2xl font-serif font-bold text-white mt-1">
                KES {averagePrice.toLocaleString()}
              </p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center">
              <FaTag />
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 border-b border-[#023020]/10 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
            <div className="relative w-full xl:w-96">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
              <input
                type="text"
                placeholder="Search by product name, description, or category..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37] transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto justify-between xl:justify-end">
              {/* Stock Filter Tabs */}
              <div className="flex space-x-2">
                {[
                  { id: 'all', label: `All (${totalProducts})` },
                  { id: 'inStock', label: `In Stock (${inStockProducts})` },
                  { id: 'outOfStock', label: `Out (${outOfStockProducts})` }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setStockFilter(tab.id)}
                    className={`px-3.5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                      stockFilter === tab.id
                        ? 'bg-[#023020] text-[#D4AF37]'
                        : 'bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Export Buttons (CSV & PDF) */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#023020]/20 bg-white text-[#023020] rounded-sm hover:border-[#D4AF37] transition-colors text-xs font-bold uppercase tracking-wider"
                >
                  <FaFileCsv className="text-emerald-700" />
                  <span>Export CSV</span>
                </button>

                <button
                  onClick={handleExportPDF}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#D4AF37] text-[#023020] rounded-sm hover:bg-[#c49f2c] transition-colors text-xs font-bold uppercase tracking-wider shadow-sm"
                >
                  <FaFilePdf />
                  <span>Export PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* DataGrid */}
          <div className="p-4">
            {loading ? (
              <div className="flex flex-col justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#023020] border-t-[#D4AF37] mb-3"></div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#023020]/60">
                  Loading Catalog...
                </span>
              </div>
            ) : (
              <DataGrid
                getRowId={(row) => row._id}
                rows={filteredProducts}
                columns={columns}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={[10, 20, 30, 50]}
                disableRowSelectionOnClick
                autoHeight
                rowHeight={72}
                sx={{
                  border: 'none',
                  fontFamily: 'inherit',
                  '& .MuiDataGrid-cell': {
                    borderBottom: '1px solid rgba(2, 48, 32, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#023020',
                    color: '#D4AF37',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  },
                  '& .MuiDataGrid-columnHeaderTitle': {
                    fontWeight: 700,
                  },
                  '& .MuiDataGrid-sortIcon, & .MuiDataGrid-menuIconButton': {
                    color: '#D4AF37',
                  },
                  '& .MuiDataGrid-footerContainer': {
                    backgroundColor: '#FAF9F6',
                    borderTop: '1px solid rgba(2, 48, 32, 0.1)',
                  },
                  '& .MuiDataGrid-row:hover': {
                    backgroundColor: '#FAF9F6',
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;