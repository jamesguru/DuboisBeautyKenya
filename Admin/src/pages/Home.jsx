import { LineChart } from "@mui/x-charts/LineChart";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { userRequest } from "../requestMethods";
import { 
  FaBox, FaShoppingBag, FaUsers, FaCalendarAlt, 
  FaArrowUp, FaExclamationTriangle, FaArrowRight, FaSync 
} from "react-icons/fa";

const Home = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeOrders: 0,
    activeUsers: 0,
    pendingTimetables: 0,
    totalRevenue: 0,
    totalLosses: 0
  });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState({
    days: [],
    revenue: []
  });

  // Convert UTC to EAT (UTC+3)
  const convertToEAT = (utcDateString) => {
    try {
      const date = new Date(utcDateString);
      return new Date(date.getTime() + 3 * 60 * 60 * 1000);
    } catch (error) {
      return new Date();
    }
  };

  // Format date for display (DD/MM/YYYY)
  const formatDate = (dateString) => {
    try {
      const date = convertToEAT(dateString);
      const day = date.getDate().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return "N/A";
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [
        productsRes,
        ordersRes,
        usersRes,
        paymentsRes,
        timetablesRes
      ] = await Promise.all([
        userRequest.get("/products"),
        userRequest.get("/orders"),
        userRequest.get("/users"),
        userRequest.get("/payments"),
        userRequest.get("/timetable").catch(() => ({ data: { data: [] } }))
      ]);

      const products = Array.isArray(productsRes.data) ? productsRes.data : productsRes.data?.data || [];
      const orders = Array.isArray(ordersRes.data) ? ordersRes.data : ordersRes.data?.data || [];
      const users = Array.isArray(usersRes.data) ? usersRes.data : usersRes.data?.data || [];
      const payments = Array.isArray(paymentsRes.data) ? paymentsRes.data : paymentsRes.data?.data || [];
      const timetables = timetablesRes.data?.data || [];

      // Completed payments
      const completedPayments = payments.filter(
        (payment) => payment.status === "completed" || payment.payment_status === "success"
      );
      const totalRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

      // Failed payments
      const failedPayments = payments.filter(
        (payment) => payment.status === "failed" || payment.payment_status === "failed"
      );
      const totalLosses = failedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

      // Active orders (status 0 or 1)
      const activeOrders = orders.filter((order) => order.status === 0 || order.status === 1).length;

      // Pending timetable requests
      const pendingTimetables = timetables.filter((t) => (t.status || "pending") === "pending").length;

      // Latest 5 transactions
      const latestTransactions = completedPayments.slice(0, 5).map((payment) => ({
        id: payment._id,
        name: `${payment.first_name || "Client"} ${payment.last_name || ""}`.trim(),
        date: formatDate(payment.created_at || payment.createdAt),
        amount: `KES ${(payment.amount || 0).toLocaleString()}`,
        status: "Completed"
      }));

      // Last 7 days revenue
      const last7Days = getLast7DaysRevenue(completedPayments);

      setStats({
        totalProducts: products.length,
        activeOrders,
        activeUsers: users.length,
        pendingTimetables,
        totalRevenue,
        totalLosses
      });

      setTransactions(latestTransactions);
      setChartData(last7Days);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Get last 7 days revenue data for chart
  const getLast7DaysRevenue = (payments) => {
    const days = [];
    const revenue = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split("T")[0];

      const dayRevenue = payments
        .filter((payment) => {
          const rawDate = payment.created_at || payment.createdAt;
          if (!rawDate) return false;
          const paymentDate = new Date(rawDate).toISOString().split("T")[0];
          return paymentDate === dateString;
        })
        .reduce((sum, payment) => sum + (payment.amount || 0), 0);

      days.push(
        date.toLocaleDateString("en-KE", { day: "numeric", month: "short" })
      );
      revenue.push(dayRevenue / 1000); // In thousands (K KES)
    }

    return { days, revenue };
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] p-8 w-full flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-[#023020] border-t-[#D4AF37] mb-4"></div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#023020]/60">
          Loading Dubois Overview...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 w-full">
      <div className="max-w-7xl mx-auto">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-[#023020]/10">
          <div>
            <span className="text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase block mb-1">
              Dubois Beauty • Executive Suite
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#023020]">
              Store Overview
            </h1>
            <p className="text-sm text-[#023020]/65 mt-1">
              Welcome back. Here is a summary of your sales, orders, and client requests.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            className="self-start sm:self-auto inline-flex items-center px-5 py-3 bg-[#023020] text-[#D4AF37] rounded-sm text-xs font-bold uppercase tracking-wider hover:bg-[#05402a] transition-all shadow-md"
          >
            <FaSync className="mr-2" />
            Refresh Data
          </button>
        </div>

        {/* 4 Key Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {/* Card 1: Total Products */}
          <Link
            to="/products"
            className="bg-white rounded-sm p-6 shadow-sm border border-[#023020]/10 hover:border-[#D4AF37] hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#023020]/55 text-xs font-bold uppercase tracking-wider">
                  Total Products
                </p>
                <h3 className="text-3xl font-serif font-bold text-[#023020] mt-2">
                  {stats.totalProducts}
                </h3>
                <p className="text-[#023020]/70 text-xs mt-2.5 flex items-center font-medium">
                  <span className="w-2 h-2 bg-emerald-600 rounded-full mr-2"></span>
                  Listed in store
                </p>
              </div>
              <div className="h-11 w-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                <FaBox />
              </div>
            </div>
          </Link>

          {/* Card 2: Active Orders */}
          <Link
            to="/orders"
            className="bg-white rounded-sm p-6 shadow-sm border border-[#023020]/10 hover:border-[#D4AF37] hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#023020]/55 text-xs font-bold uppercase tracking-wider">
                  Active Orders
                </p>
                <h3 className="text-3xl font-serif font-bold text-[#023020] mt-2">
                  {stats.activeOrders}
                </h3>
                <p className="text-amber-700 text-xs mt-2.5 flex items-center font-medium">
                  <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                  Awaiting delivery
                </p>
              </div>
              <div className="h-11 w-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                <FaShoppingBag />
              </div>
            </div>
          </Link>

          {/* Card 3: Registered Customers */}
          <Link
            to="/users"
            className="bg-white rounded-sm p-6 shadow-sm border border-[#023020]/10 hover:border-[#D4AF37] hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#023020]/55 text-xs font-bold uppercase tracking-wider">
                  Total Customers
                </p>
                <h3 className="text-3xl font-serif font-bold text-[#023020] mt-2">
                  {stats.activeUsers}
                </h3>
                <p className="text-[#023020]/70 text-xs mt-2.5 flex items-center font-medium">
                  <span className="w-2 h-2 bg-[#D4AF37] rounded-full mr-2"></span>
                  Registered accounts
                </p>
              </div>
              <div className="h-11 w-11 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                <FaUsers />
              </div>
            </div>
          </Link>

          {/* Card 4: Pending Timetables */}
          <Link
            to="/skincare-timetables"
            className="bg-[#023020] rounded-sm p-6 shadow-md border border-[#D4AF37]/40 hover:shadow-xl transition-all duration-300 group text-white"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#D4AF37]/80 text-xs font-bold uppercase tracking-wider">
                  Routine Requests
                </p>
                <h3 className="text-3xl font-serif font-bold text-white mt-2">
                  {stats.pendingTimetables}
                </h3>
                <p className="text-[#D4AF37] text-xs mt-2.5 flex items-center font-medium">
                  View timetables <FaArrowRight className="ml-1.5 text-[10px]" />
                </p>
              </div>
              <div className="h-11 w-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                <FaCalendarAlt />
              </div>
            </div>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SECTION (7 Columns): Latest Transactions */}
          <div className="lg:col-span-7 bg-white rounded-sm shadow-md border border-[#023020]/10 overflow-hidden">
            <div className="p-6 border-b border-[#023020]/10 flex items-center justify-between">
              <div>
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                  Recent Payments
                </span>
                <h3 className="text-xl font-serif font-bold text-[#023020]">
                  Latest Transactions
                </h3>
              </div>
              <Link
                to="/payments"
                className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#023020] hover:text-[#D4AF37] transition-colors"
              >
                View All <FaArrowRight className="ml-1.5 text-[10px]" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#023020] text-[#D4AF37] text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-6">Customer</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#023020]/10 text-sm">
                  {transactions.length > 0 ? (
                    transactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-[#FAF9F6] transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center">
                            <div className="h-9 w-9 bg-[#023020] text-[#D4AF37] rounded-sm flex items-center justify-center text-xs font-bold mr-3 shrink-0 border border-[#D4AF37]/30">
                              {getInitials(transaction.name)}
                            </div>
                            <span className="font-semibold text-[#023020]">
                              {transaction.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-xs text-[#023020]/70">
                          {transaction.date}
                        </td>
                        <td className="py-4 px-4 font-bold text-[#023020]">
                          {transaction.amount}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className="inline-flex items-center px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {transaction.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="py-12 px-6 text-center text-[#023020]/50 text-sm">
                        No completed transactions recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT SECTION (5 Columns): Financial Summary & Revenue Chart */}
          <div className="lg:col-span-5 space-y-6">
            {/* Financial Summary */}
            <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 p-6">
              <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                Accounts
              </span>
              <h3 className="text-xl font-serif font-bold text-[#023020] mb-5">
                Financial Summary
              </h3>

              <div className="space-y-4">
                {/* Total Revenue Card */}
                <div className="flex items-center justify-between p-5 bg-[#023020] rounded-sm border border-[#D4AF37]/40 text-white">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#D4AF37]/80 font-bold">
                      Total Revenue
                    </p>
                    <h4 className="text-2xl font-serif font-bold text-white mt-1">
                      KES {stats.totalRevenue.toLocaleString()}
                    </h4>
                  </div>
                  <div className="h-11 w-11 bg-[#D4AF37] text-[#023020] rounded-sm flex items-center justify-center shrink-0">
                    <FaArrowUp />
                  </div>
                </div>

                {/* Failed Payments Card */}
                <div className="flex items-center justify-between p-5 bg-[#FAF9F6] rounded-sm border border-red-200">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-red-800/70 font-bold">
                      Failed / Unpaid
                    </p>
                    <h4 className="text-2xl font-serif font-bold text-red-900 mt-1">
                      KES {stats.totalLosses.toLocaleString()}
                    </h4>
                  </div>
                  <div className="h-11 w-11 bg-red-100 text-red-700 rounded-sm flex items-center justify-center shrink-0">
                    <FaExclamationTriangle />
                  </div>
                </div>
              </div>
            </div>

            {/* 7-Day Revenue Chart */}
            <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 p-6">
              <div className="mb-3">
                <span className="text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest block">
                  7-Day Performance
                </span>
                <h3 className="text-xl font-serif font-bold text-[#023020]">
                  Revenue Trend (K KES)
                </h3>
              </div>

              {chartData.days.length > 0 ? (
                <LineChart
                  xAxis={[
                    {
                      data: chartData.days,
                      scaleType: "point"
                    }
                  ]}
                  series={[
                    {
                      data: chartData.revenue,
                      label: "Revenue (K KES)",
                      color: "#023020",
                      area: true,
                      showMark: true
                    }
                  ]}
                  height={270}
                  margin={{ left: 40, right: 20, top: 20, bottom: 30 }}
                  grid={{ horizontal: true }}
                  sx={{
                    ".MuiLineElement-root": {
                      strokeWidth: 3,
                      stroke: "#023020"
                    },
                    ".MuiMarkElement-root": {
                      fill: "#D4AF37",
                      stroke: "#023020",
                      strokeWidth: 2
                    },
                    ".MuiAreaElement-root": {
                      fill: "url(#duboisGoldGradient)"
                    }
                  }}
                  slotProps={{
                    legend: {
                      hidden: true
                    }
                  }}
                >
                  <defs>
                    <linearGradient id="duboisGoldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#D4AF37" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                </LineChart>
              ) : (
                <div className="h-60 flex items-center justify-center text-[#023020]/50 text-sm">
                  No revenue data recorded in the last 7 days.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;