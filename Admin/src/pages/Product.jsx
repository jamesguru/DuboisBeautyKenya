import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { userRequest } from "../requestMethods";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";

const COSMETIC_BRANDS = [
  "Dubois Essentials",
  "Dr Rashel",
  "Garnier",
  "Luron",
  "Nivea",
  "CeraVe",
  "The Ordinary",
  "La Roche-Posay",
  "Neutrogena",
  "Cetaphil",
  "Eucerin",
  "Bioderma",
  "COSRX",
  "Anua",
  "Beauty of Joseon",
  "Some By Mi",
  "Vaseline",
  "Dove",
  "Palmer's",
  "L'Oréal Paris",
  "Maybelline New York",
  "MAC Cosmetics",
  "Fenty Beauty",
  "e.l.f. Cosmetics",
  "SheaMoisture",
  "Cantu",
  "Mielle Organics",
  "Olaplex",
  "Simple",
  "Olay",
  "Good Molecules",
  "Paula's Choice",
  "The Inkey List",
];

const Product = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2];
  const [product, setProduct] = useState({});
  const [inputs, setInputs] = useState({
    title: "",
    desc: "",
    brand: "",
    originalPrice: "",
    discountedPrice: "",
    inStock: true,
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    const getProduct = async () => {
      try {
        const res = await userRequest.get(`/products/find/${id}`);
        setProduct(res.data);
        setInputs({
          title: res.data.title || "",
          desc: res.data.desc || "",
          brand: res.data.brand || "",
          originalPrice: res.data.originalPrice ?? "",
          discountedPrice: res.data.discountedPrice ?? "",
          inStock: res.data.inStock !== false,
        });
      } catch (error) {
        console.error("Error loading product:", error);
      }
    };
    if (id) getProduct();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({
      ...prev,
      [name]: name === "inStock" ? value === "true" : value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const payload = {
        ...inputs,
        originalPrice: inputs.originalPrice ? Number(inputs.originalPrice) : undefined,
        discountedPrice: inputs.discountedPrice
          ? Number(inputs.discountedPrice)
          : undefined,
      };
      const res = await userRequest.put(`/products/${id}`, payload);
      setProduct(res.data);
      setSavedMsg("Product updated successfully!");
      setTimeout(() => setSavedMsg(""), 3000);
    } catch (error) {
      console.error("Error updating product:", error);
    } finally {
      setSaving(false);
    }
  };

  const mainImage = Array.isArray(product.img) ? product.img[0] : product.img;

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-6 md:p-10 w-full">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#023020] hover:text-[#D4AF37]"
          >
            <FaArrowLeft /> Back to Catalog
          </Link>
          <Link to="/newproduct">
            <button className="bg-[#023020] text-[#D4AF37] px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider">
              Create New
            </button>
          </Link>
        </div>

        {/* Summary Header */}
        <div className="bg-white p-6 rounded-sm border border-[#023020]/10 shadow-sm flex items-center gap-5">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.title}
              className="h-20 w-20 rounded-sm object-cover border border-[#D4AF37]/40"
            />
          ) : (
            <div className="h-20 w-20 bg-[#023020] text-[#D4AF37] flex items-center justify-center font-serif font-bold text-xl rounded-sm">
              DB
            </div>
          )}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
              {product.brand || "Unbranded"} • #{product._id?.slice(-6).toUpperCase()}
            </p>
            <h2 className="text-2xl font-serif font-bold text-[#023020]">
              {product.title || "Loading..."}
            </h2>
            <p className="text-xs text-[#023020]/60">
              Status: {product.inStock !== false ? "In Stock" : "Out of Stock"}
            </p>
          </div>
        </div>

        {/* Edit Form */}
        <form
          onSubmit={handleUpdate}
          className="bg-white p-6 md:p-8 rounded-sm border border-[#023020]/10 shadow-md space-y-5"
        >
          {savedMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-sm flex items-center gap-2">
              <FaCheckCircle /> {savedMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              name="title"
              value={inputs.title}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
              Brand (Select or Type Custom)
            </label>
            <input
              list="cosmetic-brands"
              name="brand"
              value={inputs.brand}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            <datalist id="cosmetic-brands">
              {COSMETIC_BRANDS.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              name="desc"
              value={inputs.desc}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                Original Price (KES)
              </label>
              <input
                type="number"
                name="originalPrice"
                value={inputs.originalPrice}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                Discounted Price (KES)
              </label>
              <input
                type="number"
                name="discountedPrice"
                value={inputs.discountedPrice}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                Availability
              </label>
              <select
                name="inStock"
                value={String(inputs.inStock)}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#023020]/20 rounded-sm text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="true">In Stock</option>
                <option value="false">Out of Stock</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#023020] text-[#D4AF37] py-3.5 rounded-sm font-bold text-xs uppercase tracking-widest hover:bg-[#05402a] transition-all disabled:opacity-50"
          >
            {saving ? "Saving Changes..." : "Update Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Product;