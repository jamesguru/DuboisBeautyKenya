import { useState, useEffect } from "react";
import { DataGrid } from '@mui/x-data-grid';
import { userRequest } from "../requestMethods";
import { 
  FaCheckCircle, FaCheckDouble, FaClock, FaSearch, 
  FaTruck, FaBoxOpen, FaSync, FaFileCsv, FaFilePdf, 
  FaExclamationCircle, FaDollarSign, FaEye, FaTimes 
} from "react-icons/fa";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 0 | 1 | 2
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [notification, setNotification] = useState(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const showNotice = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Fetch all orders
  const getOrders = async () => {
    try {
      setLoading(true);
      const res = await userRequest.get("/orders");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setOrders(list);
    } catch (error) {
      console.error("Error fetching orders:", error);
      showNotice("Could not load orders.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
  }, []);

  // Update order status (e.g. Mark Processing = 1, Mark Delivered = 2)
  const handleUpdateOrder = async (id, newStatus = 2) => {
    try {
      await userRequest.put(`/orders/${id}`, {
        status: newStatus
      });
      setOrders(prev =>
        prev.map(order =>
          order._id === id ? { ...order, status: newStatus } : order
        )
      );
      if (selectedOrder && selectedOrder._id === id) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      showNotice(
        newStatus === 2
          ? "Order marked as Delivered."
          : "Order status updated to Processing."
      );
    } catch (error) {
      console.error("Error updating order:", error);
      showNotice("Failed to update order status.", "error");
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 0:
        return {
          text: 'Pending',
          color: 'bg-amber-50 text-amber-800 border border-amber-200',
          icon: FaClock
        };
      case 1:
        return {
          text: 'Processing',
          color: 'bg-[#D4AF37]/20 text-[#023020] border border-[#D4AF37]/50',
          icon: FaTruck
        };
      case 2:
        return {
          text: 'Delivered',
          color: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
          icon: FaCheckDouble
        };
      default:
        return {
          text: 'Unknown',
          color: 'bg-gray-100 text-gray-800 border border-gray-200',
          icon: FaBoxOpen
        };
    }
  };

  // Filter orders based on search term and status tab
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order._id?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Export filtered orders to CSV
  const handleExportCSV = () => {
    if (filteredOrders.length === 0) {
      showNotice("No orders to export.", "error");
      return;
    }

    const headers = ["Order ID", "Customer", "Email", "Phone", "Total (KES)", "Status", "Date"];
    const rows = filteredOrders.map((o) => [
      `#${o._id?.slice(-6).toUpperCase()}`,
      `"${(o.name || "").replace(/"/g, '""')}"`,
      `"${(o.email || "").replace(/"/g, '""')}"`,
      `"${(o.phone || "").replace(/"/g, '""')}"`,
      o.total || 0,
      getStatusInfo(o.status).text,
      o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-KE") : "N/A"
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `dubois_orders_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotice("Orders exported to CSV.");
  };

  // Export branded PDF Report
  const handleExportPDF = () => {
    if (filteredOrders.length === 0) {
      showNotice("No orders to export.", "error");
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

    const rowsHtml = filteredOrders
      .map((o) => {
        const statusLabel = getStatusInfo(o.status).text;
        return `
          <tr>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-family:monospace;font-size:12px;">#${escapeHtml(o._id?.slice(-6).toUpperCase())}</td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#023020;font-size:13px;">${escapeHtml(o.name || "Customer")}</td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-size:12px;color:#444;">${escapeHtml(o.email || "—")}</td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#023020;font-size:13px;">KES ${(o.total || 0).toLocaleString()}</td>
            <td style="padding:10px;border-bottom:1px solid #e5e7eb;font-size:11px;font-weight:700;text-transform:uppercase;">${escapeHtml(statusLabel)}</td>
          </tr>
        `;
      })
      .join("");

    const printWindow = window.open("", "_blank", "width=1000,height=750");
    if (!printWindow) {
      showNotice("Please allow pop-ups to export the PDF report.", "error");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Dubois Beauty — Orders Report (${today})</title>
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
            @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="brand">DUBOIS BEAUTY</h1>
              <div class="subtitle">Customer Orders Report</div>
            </div>
            <div class="meta">
              <div>Generated: ${today}</div>
              <div>Orders Listed: ${filteredOrders.length}</div>
              <div>Total Value: KES ${filteredOrders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString()}</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <script>window.onload = function() { setTimeout(function() { window.print(); }, 400); };</script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showNotice("PDF report ready — choose 'Save as PDF' in the dialog.");
  };

  const columns = [
    {
      field: "_id",
      headerName: "Order ID",
      width: 115,
      renderCell: (params) => (
        <span className="font-mono text-xs font-bold text-[#023020]/65">
          #{params.row._id?.slice(-6).toUpperCase()}
        </span>
      )
    },
    {
      field: "name",
      headerName: "Customer",
      flex: 1,
      minWidth: 180,
      renderCell: (params) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-sm bg-[#023020] text-[#D4AF37] border border-[#D4AF37]/40 flex items-center justify-center text-xs font-bold shrink-0">
            {params.row.name?.charAt(0)?.toUpperCase() || 'C'}
          </div>
          <span className="font-bold text-[#023020] truncate">{params.row.name || "Customer"}</span>
        </div>
      )
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <span className="text-xs text-[#023020]/75">{params.value || "—"}</span>
      )
    },
    {
      field: "total",
      headerName: "Total",
      width: 135,
      renderCell: (params) => (
        <span className="font-bold text-[#023020]">
          KES {(params.row.total || 0).toLocaleString()}
        </span>
      )
    },
    {
      field: "status",
      headerName: "Status",
      width: 145,
      renderCell: (params) => {
        const statusInfo = getStatusInfo(params.row.status);
        const StatusIcon = statusInfo.icon;
        return (
          <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-sm ${statusInfo.color} text-xs font-bold uppercase tracking-wider`}>
            <StatusIcon size={11} />
            <span>{statusInfo.text}</span>
          </div>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 210,
      sortable: false,
      renderCell: (params) => {
        const canDeliver = params.row.status === 0 || params.row.status === 1;
        return (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedOrder(params.row)}
              title="View Order Details"
              className="p-2 border border-[#023020]/20 bg-white text-[#023020] rounded-sm hover:border-[#D4AF37] transition-colors"
            >
              <FaEye size={12} />
            </button>

            {canDeliver ? (
              <button
                onClick={() => handleUpdateOrder(params.row._id, 2)}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#023020] text-[#D4AF37] rounded-sm hover:bg-[#05402a] transition-colors text-xs font-bold uppercase tracking-wider"
              >
                <FaCheckCircle size={12} />
                <span>Mark Delivered</span>
              </button>
            ) : (
              <span className="text-emerald-700 text-xs font-bold uppercase tracking-wider px-2">
                Completed
              </span>
            )}
          </div>
        );
      },
    },
  ];

  // Calculate statistics
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => order.status === 0).length;
  const processingOrders = orders.filter(order => order.status === 1).length;
  const deliveredOrders = orders.filter(order => order.status === 2).length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);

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
              Order Management
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Track customer purchases, update dispatch statuses, and confirm deliveries.
            </p>
          </div>

          <button
            onClick={getOrders}
            className="self-start sm:self-auto inline-flex items-center px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-all shadow-md"
          >
            <FaSync className={`mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh Orders
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Total Orders</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{totalOrders}</p>
              <p className="text-xs text-emerald-700 mt-1">{deliveredOrders} delivered</p>
            </div>
            <div className="w-11 h-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center">
              <FaBoxOpen className="text-lg" />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Pending</p>
              <p className="text-3xl font-serif font-bold text-amber-700 mt-1">{pendingOrders}</p>
              <p className="text-xs text-[#023020]/55 mt-1">Awaiting dispatch</p>
            </div>
            <div className="w-11 h-11 bg-amber-50 text-amber-700 border border-amber-200 rounded-sm flex items-center justify-center">
              <FaClock className="text-lg" />
            </div>
          </div>

          <div className="bg-white rounded-sm shadow-sm p-6 border border-[#023020]/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#023020]/55">Processing</p>
              <p className="text-3xl font-serif font-bold text-[#023020] mt-1">{processingOrders}</p>
              <p className="text-xs text-[#023020]/55 mt-1">In transit</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37]/20 text-[#023020] rounded-sm flex items-center justify-center">
              <FaTruck className="text-lg" />
            </div>
          </div>

          <div className="bg-[#023020] rounded-sm shadow-md p-6 border border-[#D4AF37]/40 flex items-center justify-between text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]/80">Order Value</p>
              <p className="text-2xl font-serif font-bold text-white mt-1">
                KES {totalRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-[#D4AF37] mt-1">Gross order total</p>
            </div>
            <div className="w-11 h-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center">
              <FaDollarSign className="text-lg" />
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
                placeholder="Search by customer name, email, or order ID..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#023020]/15 rounded-sm text-sm text-[#023020] focus:outline-none focus:border-[#D4AF37] transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto justify-between xl:justify-end">
              {/* Status Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: `All (${totalOrders})` },
                  { id: 0, label: `Pending (${pendingOrders})` },
                  { id: 1, label: `Processing (${processingOrders})` },
                  { id: 2, label: `Delivered (${deliveredOrders})` }
                ].map((tab) => (
                  <button
                    key={String(tab.id)}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
                      statusFilter === tab.id
                        ? 'bg-[#023020] text-[#D4AF37]'
                        : 'bg-[#FAF9F6] text-[#023020]/70 hover:text-[#023020]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Export Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#023020]/20 bg-white text-[#023020] rounded-sm hover:border-[#D4AF37] transition-colors text-xs font-bold uppercase tracking-wider"
                >
                  <FaFileCsv className="text-emerald-700" />
                  <span>CSV</span>
                </button>
                <button
                  onClick={handleExportPDF}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#D4AF37] text-[#023020] rounded-sm hover:bg-[#c49f2c] transition-colors text-xs font-bold uppercase tracking-wider shadow-sm"
                >
                  <FaFilePdf />
                  <span>PDF</span>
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
                  Loading Orders...
                </span>
              </div>
            ) : (
              <DataGrid
                getRowId={(row) => row._id}
                rows={filteredOrders}
                columns={columns}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={[10, 20, 30, 50]}
                disableRowSelectionOnClick
                autoHeight
                rowHeight={62}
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-sm shadow-2xl border border-[#D4AF37]/40 overflow-hidden">
            <div className="bg-[#023020] text-white p-6 flex justify-between items-center">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                  Order #{selectedOrder._id?.slice(-6).toUpperCase()}
                </span>
                <h3 className="text-2xl font-serif font-bold mt-0.5">
                  {selectedOrder.name || "Customer Order"}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-white/70 hover:text-[#D4AF37] p-1"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-[#FAF9F6] p-4 rounded-sm border border-[#023020]/10">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Email</span>
                  <span className="font-semibold text-[#023020] break-all">{selectedOrder.email || "—"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Phone</span>
                  <span className="font-semibold text-[#023020]">{selectedOrder.phone || "—"}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Order Total</span>
                  <span className="font-bold text-[#023020]">
                    KES {(selectedOrder.total || 0).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#023020]/50 block">Status</span>
                  <span className="font-bold uppercase text-[#023020]">
                    {getStatusInfo(selectedOrder.status).text}
                  </span>
                </div>
              </div>

              {selectedOrder.address && (
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#023020] block mb-1">
                    Delivery Address
                  </span>
                  <p className="text-xs text-[#023020]/75 bg-[#FAF9F6] p-3 rounded-sm border border-[#023020]/10">
                    {typeof selectedOrder.address === "string"
                      ? selectedOrder.address
                      : JSON.stringify(selectedOrder.address)}
                  </p>
                </div>
              )}

              {Array.isArray(selectedOrder.products) && selectedOrder.products.length > 0 && (
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#023020] block mb-2">
                    Ordered Items ({selectedOrder.products.length})
                  </span>
                  <div className="max-h-40 overflow-y-auto divide-y divide-[#023020]/10 border border-[#023020]/10 rounded-sm">
                    {selectedOrder.products.map((item, i) => (
                      <div key={i} className="p-2.5 flex justify-between items-center text-xs">
                        <span className="font-semibold text-[#023020]">
                          {item.title || item.name || `Item ${i + 1}`}
                        </span>
                        <span className="text-[#023020]/70 font-bold">
                          x{item.quantity || 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#023020]/10 flex flex-wrap gap-3">
                {selectedOrder.status === 0 && (
                  <button
                    onClick={() => handleUpdateOrder(selectedOrder._id, 1)}
                    className="flex-1 bg-[#D4AF37] text-[#023020] py-3 px-4 rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-[#c49f2c] transition-colors flex items-center justify-center gap-2"
                  >
                    <FaTruck /> Mark Processing
                  </button>
                )}
                {(selectedOrder.status === 0 || selectedOrder.status === 1) && (
                  <button
                    onClick={() => handleUpdateOrder(selectedOrder._id, 2)}
                    className="flex-1 bg-[#023020] text-[#D4AF37] py-3 px-4 rounded-sm font-bold text-xs uppercase tracking-wider hover:bg-[#05402a] transition-colors flex items-center justify-center gap-2"
                  >
                    <FaCheckCircle /> Mark Delivered
                  </button>
                )}
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="py-3 px-4 border border-[#023020]/25 text-[#023020] rounded-sm font-bold text-xs uppercase tracking-wider hover:border-[#023020] transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;