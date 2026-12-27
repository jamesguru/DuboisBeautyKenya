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
    const headers = ["ID", "Title", "Brand", "Categories", "Price (KES)", "Stock"];
    const rows = filteredProducts.map((p) => [
      p._id,
      `"${(p.title || "").replace(/"/g, '""')}"`,
      `"${(p.brand || "").replace(/"/g, '""')}"`,
      `"${(p.categories || []).join(", ")}"`,
      p.discountedPrice || p.originalPrice || 0,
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
          KES {(params.row.discountedPrice || params.row.originalPrice || 0).toLocaleString()}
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
          {notification.type === "error" ? <FaExclamationCircle /> : <FaCheckCircle />}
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
              <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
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
            <div><p className="text-xs font-bold uppercase text-[#023020]/55">Total</p><p className="text-2xl font-serif font-bold text-[#023020]">{totalProducts}</p></div>
            <FaBox className="text-[#D4AF37]" />
          </div>
          <div className="bg-white p-5 rounded-sm border border-[#023020]/10 flex justify-between items-center">
            <div><p className="text-xs font-bold uppercase text-[#023020]/55">In Stock</p><p className="text-2xl font-serif font-bold text-emerald-800">{inStockProducts}</p></div>
            <FaCheckCircle className="text-emerald-700" />
          </div>
          <div className="bg-white p-5 rounded-sm border border-[#023020]/10 flex justify-between items-center">
            <div><p className="text-xs font-bold uppercase text-[#023020]/55">Out</p><p className="text-2xl font-serif font-bold text-red-800">{outOfStockProducts}</p></div>
            <FaExclamationTriangle className="text-red-700" />
          </div>
          <div className="bg-[#023020] text-white p-5 rounded-sm border border-[#D4AF37]/40 flex justify-between items-center">
            <div><p className="text-xs font-bold uppercase text-[#D4AF37]">Avg Price</p><p className="text-xl font-serif font-bold">KES {averagePrice.toLocaleString()}</p></div>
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
                  <option key={b} value={b}>{b}</option>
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