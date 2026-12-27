import { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Link } from "react-router-dom";
import { userRequest } from "../requestMethods";
import {
  FaTrash,
  FaEdit,
  FaPlus,
  FaSearch,
  FaBox,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTag,
  FaFileCsv,
  FaFilePdf,
  FaSync,
  FaExclamationCircle,
} from "react-icons/fa";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("");
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });
  const [notification, setNotification] = useState(null);

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const getProducts = async () => {
    try {
      setLoading(true);
      const res = await userRequest.get("/products?paginate=false");
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.products || [];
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

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await userRequest.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((item) => item._id !== id));
      showNotice("Product deleted from catalog.");
    } catch (error) {
      showNotice("Failed to delete product.", "error");
    }
  };

  const uniqueBrands = [
    ...new Set(products.map((p) => p.brand).filter(Boolean)),
  ].sort();

  const filteredProducts = products.filter((product) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      product.title?.toLowerCase().includes(q) ||
      product.desc?.toLowerCase().includes(q) ||
      product.brand?.toLowerCase().includes(q) ||
      product.categories?.some((c) => c.toLowerCase().includes(q));

    const matchesBrand = !brandFilter || product.brand === brandFilter;
    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "inStock" && product.inStock) ||
      (stockFilter === "outOfStock" && !product.inStock);

    return matchesSearch && matchesBrand && matchesStock;
  });

  const handleExportCSV = () => {
    if (filteredProducts.length === 0) {
      showNotice("No products to export.", "error");
      return;
    }
    const headers = [
      "ID",
      "Title",
      "Brand",
      "Categories",
      "Price (KES)",
      "Wholesale Price (KES)",
      "Min Wholesale Qty",
      "Stock",
    ];
    const rows = filteredProducts.map((p) => [
      p._id,
      `"${(p.title || "").replace(/"/g, '""')}"`,
      `"${(p.brand || "").replace(/"/g, '""')}"`,
      `"${(p.categories || []).join(", ")}"`,
      p.discountedPrice || p.originalPrice || 0,
      p.wholesalePrice || "",
      p.wholesaleMinimumQuantity || "",
      p.inStock ? "In Stock" : "Out of Stock",
    ]);
    const csv =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = `dubois_catalog_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    showNotice("Catalog exported to CSV.");
  };

  // Export branded customer-ready PDF Catalogue (opens Save as PDF dialog)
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
      year: "numeric",
    });

    const filterLabel = [
      brandFilter ? `Brand: ${brandFilter}` : null,
      stockFilter === "inStock"
        ? "In Stock Only"
        : stockFilter === "outOfStock"
        ? "Out of Stock Only"
        : null,
      searchTerm ? `Search: "${searchTerm}"` : null,
    ]
      .filter(Boolean)
      .join(" • ");

    const rowsHtml = filteredProducts
      .map((p, index) => {
        const imgSrc = Array.isArray(p.img) ? p.img[0] : p.img;
        const salePrice = Number(p.discountedPrice || p.originalPrice || 0);
        const origPrice = Number(p.originalPrice || 0);
        const hasDiscount = p.discountedPrice && origPrice > salePrice;
        const hasWholesale =
          Number(p.wholesalePrice) > 0 && Number(p.wholesaleMinimumQuantity) > 0;
        const shortDesc = (p.desc || "").split("\n")[0].slice(0, 140);

        return `
          <tr>
            <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;font-size:11px;color:#666;vertical-align:middle;">
              ${index + 1}
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;vertical-align:middle;width:54px;">
              ${
                imgSrc
                  ? `<img src="${escapeHtml(imgSrc)}" alt="" crossorigin="anonymous" style="width:48px;height:48px;object-fit:cover;border-radius:3px;border:1px solid #D4AF37;" />`
                  : `<div style="width:48px;height:48px;background:#023020;color:#D4AF37;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:12px;border-radius:3px;">DB</div>`
              }
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;vertical-align:middle;">
              <div style="font-weight:700;color:#023020;font-size:12.5px;margin-bottom:3px;">
                ${escapeHtml(p.title || "Untitled Product")}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:4px;">
                ${
                  p.brand
                    ? `<span style="display:inline-block;padding:1.5px 6px;background:#023020;color:#D4AF37;font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;border-radius:2px;">${escapeHtml(p.brand)}</span>`
                    : ""
                }
                ${
                  Array.isArray(p.categories) && p.categories.length > 0
                    ? `<span style="display:inline-block;padding:1.5px 6px;background:#f3f4f6;color:#023020;font-size:8.5px;font-weight:600;border-radius:2px;">${escapeHtml(p.categories.slice(0, 2).join(", "))}</span>`
                    : ""
                }
              </div>
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;color:#4b5563;vertical-align:middle;max-width:210px;line-height:1.4;">
              ${escapeHtml(shortDesc || "—")}
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;vertical-align:middle;white-space:nowrap;">
              <div style="font-weight:700;color:#023020;font-size:12.5px;">
                KES ${salePrice.toLocaleString()}
              </div>
              ${
                hasDiscount
                  ? `<div style="font-size:10px;color:#9ca3af;text-decoration:line-through;">KES ${origPrice.toLocaleString()}</div>`
                  : ""
              }
              ${
                hasWholesale
                  ? `<div style="font-size:9px;color:#065f46;font-weight:700;margin-top:2px;">Wholesale: KES ${Number(p.wholesalePrice).toLocaleString()} (${p.wholesaleMinimumQuantity}+ pcs)</div>`
                  : ""
              }
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;vertical-align:middle;white-space:nowrap;">
              <span style="padding:3px 7px;font-size:9px;font-weight:700;text-transform:uppercase;border-radius:2px;${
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
      showNotice("Please allow pop-ups to download the PDF catalogue.", "error");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Dubois Beauty — Product Catalogue (${today})</title>
          <style>
            @page { size: A4; margin: 12mm; }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              color: #023020;
              margin: 0;
              padding: 0;
              background: #ffffff;
            }
            .header {
              background: #023020;
              color: #ffffff;
              padding: 20px 24px;
              border-bottom: 4px solid #D4AF37;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .brand {
              font-family: Georgia, serif;
              font-size: 24px;
              font-weight: bold;
              color: #D4AF37;
              margin: 0;
              letter-spacing: 1px;
            }
            .subtitle {
              font-size: 10px;
              letter-spacing: 3px;
              text-transform: uppercase;
              color: rgba(255,255,255,0.85);
              margin-top: 4px;
            }
            .meta {
              text-align: right;
              font-size: 10.5px;
              color: #D4AF37;
              line-height: 1.6;
            }
            .filter-bar {
              background: #FAF9F6;
              border-bottom: 1px solid #e5e7eb;
              padding: 8px 24px;
              font-size: 10px;
              color: #023020;
              font-weight: 600;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 14px;
            }
            th {
              background: #023020;
              color: #D4AF37;
              text-align: left;
              padding: 9px 8px;
              font-size: 9.5px;
              text-transform: uppercase;
              letter-spacing: 1.2px;
            }
            tr { page-break-inside: avoid; }
            .footer {
              margin-top: 22px;
              padding-top: 10px;
              border-top: 1px solid #D4AF37;
              font-size: 9.5px;
              color: #4b5563;
              display: flex;
              justify-content: space-between;
            }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="brand">DUBOIS BEAUTY</h1>
              <div class="subtitle">Official Product Catalogue</div>
            </div>
            <div class="meta">
              <div>Date: ${today}</div>
              <div>Total Items: ${filteredProducts.length}</div>
              <div>WhatsApp: +254 727 632051</div>
              <div>duboisbeauty.co.ke</div>
            </div>
          </div>

          ${
            filterLabel
              ? `<div class="filter-bar">Showing: ${escapeHtml(filterLabel)}</div>`
              : ""
          }

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Product &amp; Brand</th>
                <th>Overview</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            <span>Dubois Beauty Kenya &bull; Order via WhatsApp: 0727 632 051</span>
            <span>All prices in Kenyan Shillings (KES) &bull; Subject to availability</span>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showNotice("PDF catalogue ready — select 'Save as PDF' to download.");
  };

  const columns = [
    {
      field: "_id",
      headerName: "ID",
      width: 90,
      renderCell: (params) => (
        <span className="text-xs font-mono text-[#023020]/50">
          #{params.value?.slice(-6).toUpperCase()}
        </span>
      ),
    },
    {
      field: "product",
      headerName: "Product",
      flex: 1.3,
      minWidth: 260,
      renderCell: (params) => {
        const imgSrc = Array.isArray(params.row.img)
          ? params.row.img[0]
          : params.row.img;
        return (
          <div className="flex items-center space-x-3 py-1.5">
            {imgSrc ? (
              <img
                className="h-12 w-12 rounded-sm object-cover border border-[#023020]/15 shrink-0"
                src={imgSrc}
                alt={params.row.title}
              />
            ) : (
              <div className="h-12 w-12 rounded-sm bg-[#023020] text-[#D4AF37] flex items-center justify-center text-xs font-serif font-bold shrink-0">
                DB
              </div>
            )}
            <div className="min-w-0">
              <div className="font-bold text-[#023020] truncate">
                {params.row.title}
              </div>
              <div className="flex flex-wrap gap-1 mt-0.5">
                {params.row.brand && (
                  <span className="text-[10px] font-bold uppercase text-[#D4AF37] bg-[#023020] px-1.5 py-0.5 rounded-sm">
                    {params.row.brand}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      field: "originalPrice",
      headerName: "Price",
      width: 130,
      renderCell: (params) => (
        <span className="font-bold text-[#023020]">
          KES{" "}
          {(
            params.row.discountedPrice ||
            params.row.originalPrice ||
            0
          ).toLocaleString()}
        </span>
      ),
    },
    {
      field: "inStock",
      headerName: "Stock",
      width: 125,
      renderCell: (params) => (
        <span
          className={`px-2.5 py-1 rounded-sm text-xs font-bold uppercase ${
            params.row.inStock
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {params.row.inStock ? "In Stock" : "Out"}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 140,
      sortable: false,
      renderCell: (params) => (
        <div className="flex items-center space-x-2">
          <Link to={`/product/${params.row._id}`}>
            <button className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase">
              <FaEdit size={11} /> Edit
            </button>
          </Link>
          <button
            onClick={() => handleDelete(params.row._id, params.row.title)}
            className="p-2 bg-red-50 text-red-700 rounded-sm hover:bg-red-700 hover:text-white"
          >
            <FaTrash size={12} />
          </button>
        </div>
      ),
    },
  ];

  const totalProducts = products.length;
  const inStockProducts = products.filter((p) => p.inStock).length;
  const outOfStockProducts = totalProducts - inStockProducts;
  const averagePrice =
    products.length > 0
      ? Math.round(
          products.reduce(
            (sum, p) => sum + (p.discountedPrice || p.originalPrice || 0),
            0
          ) / products.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 w-full">
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-sm shadow-2xl border text-xs font-bold uppercase ${
            notification.type === "error"
              ? "bg-red-900 text-white border-red-400"
              : "bg-[#023020] text-[#D4AF37] border-[#D4AF37]"
          }`}
        >
          {notification.type === "error" ? (
            <FaExclamationCircle />
          ) : (
            <FaCheckCircle />
          )}
          <span>{notification.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Admin Suite
            </span>
            <h1 className="text-3xl font-serif font-bold text-[#023020]">
              Product Catalog
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={getProducts}
              className="inline-flex items-center px-4 py-3 border border-[#023020]/20 bg-white text-[#023020] rounded-sm text-xs font-bold uppercase"
            >
              <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} />{" "}
              Refresh
            </button>
            <Link to="/newproduct">
              <button className="inline-flex items-center gap-2 px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase shadow">
                <FaPlus size={12} /> Add Product
              </button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-sm border border-[#023020]/10 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold uppercase text-[#023020]/55">
                Total
              </p>
              <p className="text-2xl font-serif font-bold text-[#023020]">
                {totalProducts}
              </p>
            </div>
            <FaBox className="text-[#D4AF37]" />
          </div>
          <div className="bg-white p-5 rounded-sm border border-[#023020]/10 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold uppercase text-[#023020]/55">
                In Stock
              </p>
              <p className="text-2xl font-serif font-bold text-emerald-800">
                {inStockProducts}
              </p>
            </div>
            <FaCheckCircle className="text-emerald-700" />
          </div>
          <div className="bg-white p-5 rounded-sm border border-[#023020]/10 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold uppercase text-[#023020]/55">
                Out
              </p>
              <p className="text-2xl font-serif font-bold text-red-800">
                {outOfStockProducts}
              </p>
            </div>
            <FaExclamationTriangle className="text-red-700" />
          </div>
          <div className="bg-[#023020] text-white p-5 rounded-sm border border-[#D4AF37]/40 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold uppercase text-[#D4AF37]">
                Avg Price
              </p>
              <p className="text-xl font-serif font-bold">
                KES {averagePrice.toLocaleString()}
              </p>
            </div>
            <FaTag className="text-[#D4AF37]" />
          </div>
        </div>

        <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 overflow-hidden">
          <div className="p-5 border-b border-[#023020]/10 flex flex-col lg:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
              <input
                type="text"
                placeholder="Search title, brand, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="px-3 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-xs font-bold text-[#023020]"
              >
                <option value="">All Brands</option>
                {uniqueBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              {["all", "inStock", "outOfStock"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStockFilter(tab)}
                  className={`px-3 py-2 rounded-sm text-xs font-bold uppercase ${
                    stockFilter === tab
                      ? "bg-[#023020] text-[#D4AF37]"
                      : "bg-[#FAF9F6] text-[#023020]/70"
                  }`}
                >
                  {tab === "all" ? "All" : tab === "inStock" ? "In Stock" : "Out"}
                </button>
              ))}

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#023020]/20 bg-white text-[#023020] rounded-sm text-xs font-bold uppercase"
              >
                <FaFileCsv className="text-emerald-700" /> CSV
              </button>

              <button
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D4AF37] text-[#023020] rounded-sm hover:bg-[#c49f2c] transition-colors text-xs font-bold uppercase shadow-sm"
              >
                <FaFilePdf /> PDF Catalogue
              </button>
            </div>
          </div>

          <div className="p-4">
            <DataGrid
              getRowId={(row) => row._id}
              rows={filteredProducts}
              columns={columns}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[10, 20, 30, 50]}
              loading={loading}
              disableRowSelectionOnClick
              autoHeight
              rowHeight={72}
              sx={{
                border: "none",
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#023020",
                  color: "#D4AF37",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;