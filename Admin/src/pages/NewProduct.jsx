import {
  FaPlus,
  FaTrash,
  FaSearch,
  FaBold,
  FaItalic,
  FaListUl,
  FaListOl,
} from "react-icons/fa";
import axios from "axios";
import { userRequest } from "../requestMethods";
import { useState, useRef, useEffect } from "react";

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
  "Vichy",
  "Paula's Choice",
  "The Inkey List",
  "Good Molecules",
  "COSRX",
  "Anua",
  "Beauty of Joseon",
  "Some By Mi",
  "Isntree",
  "Innisfree",
  "Laneige",
  "Axis-Y",
  "Skin1004",
  "Mixsoon",
  "Haruharu Wonder",
  "Klairs",
  "Medicube",
  "Tirtir",
  "Vaseline",
  "Dove",
  "Palmer's",
  "Bio-Oil",
  "Simple",
  "Olay",
  "L'Oréal Paris",
  "Maybelline New York",
  "NYX Professional Makeup",
  "MAC Cosmetics",
  "Fenty Beauty",
  "Fenty Skin",
  "e.l.f. Cosmetics",
  "Huda Beauty",
  "Rare Beauty",
  "Charlotte Tilbury",
  "NARS",
  "Clinique",
  "Estée Lauder",
  "Dior Beauty",
  "Lancôme",
  "Bobbi Brown",
  "Revlon",
  "Rimmel London",
  "Black Opal",
  "IMAN Cosmetics",
  "Zaron Cosmetics",
  "Nouba",
  "L.A. Girl",
  "Juvia's Place",
  "Mielle Organics",
  "SheaMoisture",
  "Cantu",
  "Aunt Jackie's",
  "Eco Style",
  "Carol's Daughter",
  "Olaplex",
  "Kérastase",
  "TRESemmé",
  "Pantene",
  "OGX",
  "Amika",
  "Briogeo",
  "Differin",
  "PanOxyl",
  "Aquaphor",
  "Aveeno",
  "Vanicream",
  "Amlactin",
  "Naturium",
  "Topicals",
  "Glow Recipe",
  "Drunk Elephant",
  "Kiehl's",
  "First Aid Beauty",
  "Summer Fridays",
  "Pixi",
  "Byoma",
  "Elf Skin",
  "Nice & Lovely",
  "Darling",
  "Movit",
  "Kojie San",
  "Fair & White",
  "QEI+",
  "Makari",
  "Mederma",
  "Sun Bum",
  "Supergoop!",
  "EltaMD",
  "Bondi Sands",
];

const BEAUTY_DATA = {
  categories: [
    "Skincare",
    "Makeup",
    "Hair Care",
    "Fragrance",
    "Bath & Body",
    "Tools & Accessories",
    "Men's Care",
    "Sun Care",
    "Oral Care",
    "Wellness & Supplements",
    "Toners",
    "Serums",
    "Foundations",
    "Lotions",
    "Cleansers",
    "Moisturizers",
    "Face Masks",
    "Eye Creams",
    "Lip Care",
    "Face Oils",
    "Exfoliators & Scrubs",
    "Sunscreen",
    "BB & CC Creams",
    "Concealers",
    "Powders",
    "Blush",
    "Bronzers",
    "Highlighters",
    "Eyeshadow",
    "Eyeliner",
    "Mascara",
    "Eyebrow Products",
    "Lipstick",
    "Lip Gloss",
    "Lip Liner",
    "Makeup Remover",
    "Setting Sprays",
    "Primers",
    "Shampoo",
    "Conditioner",
    "Hair Masks",
    "Hair Oils",
    "Hair Serums",
    "Hair Styling",
    "Body Lotion",
    "Body Wash",
    "Body Scrubs",
    "Hand Cream",
    "Body Oil",
  ],
  concern: [
    "Dry Skin",
    "Pigmentation",
    "Hyperpigmentation",
    "Dark Spots",
    "Oil Control",
    "Anti Acne",
    "Acne",
    "Skin Brightening",
    "UV Protection",
    "Sunburn",
    "Night Routine",
    "Anti Aging",
    "Wrinkles",
    "Fine Lines",
    "Redness",
    "Irritation",
    "Sensitivity",
    "Large Pores",
    "Blackheads",
    "Whiteheads",
    "Clogged Pores",
    "Uneven Skin Tone",
    "Dull Skin",
    "Dehydrated Skin",
    "Combination Skin",
    "Razor Bumps",
    "Body Acne",
    "Stretch Marks",
    "Dark Circles",
    "Damaged Hair",
    "Frizzy Hair",
    "Dandruff",
    "Hairfall",
    "Hair Growth",
  ],
  skintype: [
    "All",
    "Oily",
    "Dry",
    "Sensitive",
    "Normal",
    "Combination",
    "Acne-Prone",
    "Mature",
    "Dehydrated",
  ],
};

const NewProduct = () => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [inputs, setInputs] = useState({ brand: "" });
  const [uploading, setUploading] = useState("Ready to upload");
  const [brandSearch, setBrandSearch] = useState("");
  const [selectedOptions, setSelectedOptions] = useState({
    concern: [],
    skintype: [],
    categories: [],
  });
  const [searchTerms, setSearchTerms] = useState({
    concern: "",
    skintype: "",
    categories: "",
  });
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const filteredBrands = COSMETIC_BRANDS.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase())
  );

  const autoResizeTextarea = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [inputs.desc]);

  const getFilteredOptions = (field) => {
    const term = searchTerms[field].toLowerCase();
    if (!term) return BEAUTY_DATA[field];
    return BEAUTY_DATA[field].filter((option) =>
      option.toLowerCase().includes(term)
    );
  };

  const compressImageToWebP = (file, maxWidth = 800, quality = 0.8) =>
    new Promise((resolve, reject) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxWidth) {
            height = height * (maxWidth / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(resolve, "image/webp", quality);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = URL.createObjectURL(file);
    });

  const imageChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).slice(0, 4 - selectedImages.length);
      if (files.length === 0) {
        alert("You can only upload up to 4 images");
        return;
      }
      setUploading("Compressing images to WebP...");
      try {
        const compressedImages = await Promise.all(
          files.map(async (file) => {
            const compressedBlob = await compressImageToWebP(file);
            return {
              originalFile: file,
              compressedBlob,
              preview: URL.createObjectURL(compressedBlob),
              name: file.name.replace(/\.[^/.]+$/, ".webp"),
            };
          })
        );
        setSelectedImages((prev) => [...prev, ...compressedImages]);
        setUploading(`Added ${files.length} WebP image(s). Ready to upload.`);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } catch (err) {
        setUploading("Error compressing images");
      }
    }
  };

  const removeImage = (index) => {
    setSelectedImages((prev) => {
      const next = [...prev];
      URL.revokeObjectURL(next[index].preview);
      next.splice(index, 1);
      return next;
    });
  };

  const handleSelectChange = (field, value) => {
    if (value && !selectedOptions[field].includes(value)) {
      setSelectedOptions((prev) => ({
        ...prev,
        [field]: [...prev[field], value],
      }));
    }
    setSearchTerms((prev) => ({ ...prev, [field]: "" }));
  };

  const handleRemoveOption = (name, value) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [name]: prev[name].filter((option) => option !== value),
    }));
  };

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const insertFormatting = (type) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = inputs.desc?.substring(start, end) || "";
    let newText = inputs.desc || "";
    let newCursorPos = start;

    switch (type) {
      case "bold":
        newText = newText.substring(0, start) + "**" + selectedText + "**" + newText.substring(end);
        newCursorPos = start + 2 + selectedText.length + 2;
        break;
      case "italic":
        newText = newText.substring(0, start) + "*" + selectedText + "*" + newText.substring(end);
        newCursorPos = start + 1 + selectedText.length + 1;
        break;
      case "bullet":
        newText = newText.substring(0, start) + "• " + selectedText + newText.substring(end);
        newCursorPos = start + 2 + selectedText.length;
        break;
      case "number":
        newText = newText.substring(0, start) + "1. " + selectedText + newText.substring(end);
        newCursorPos = start + 3 + selectedText.length;
        break;
      case "newline":
        newText = newText.substring(0, start) + "\n• " + newText.substring(start);
        newCursorPos = start + 3;
        break;
      default:
        return;
    }

    setInputs((prev) => ({ ...prev, desc: newText }));
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
      autoResizeTextarea();
    }, 0);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (selectedImages.length === 0) {
      alert("Please select at least one image");
      return;
    }
    if (!inputs.title || !inputs.desc) {
      alert("Please fill in Title and Description");
      return;
    }

    setUploading("Starting upload...");
    try {
      const uploadedUrls = [];
      for (let i = 0; i < selectedImages.length; i++) {
        const image = selectedImages[i];
        const data = new FormData();
        const webpFile = new File(
          [image.compressedBlob],
          `product_${Date.now()}_${i}.webp`,
          { type: "image/webp" }
        );
        data.append("file", webpFile);
        data.append("upload_preset", "uploads");

        setUploading(`Uploading image ${i + 1} of ${selectedImages.length}...`);
        const uploadRes = await axios.post(
          "https://api.cloudinary.com/v1_1/dkjenslgr/image/upload",
          data
        );
        uploadedUrls.push(uploadRes.data.secure_url || uploadRes.data.url);
      }

      setUploading("Finalizing product creation...");
      const productData = {
        title: inputs.title,
        desc: inputs.desc,
        whatinbox: inputs.whatinbox || "",
        img: uploadedUrls,
        video: inputs.video || "",
        wholesalePrice: inputs.wholesalePrice ? Number(inputs.wholesalePrice) : undefined,
        wholesaleMinimumQuantity: inputs.wholesaleMinimumQuantity
          ? Number(inputs.wholesaleMinimumQuantity)
          : undefined,
        categories: selectedOptions.categories,
        concern: selectedOptions.concern,
        brand: inputs.brand || "",
        skintype: selectedOptions.skintype,
        originalPrice: inputs.originalPrice ? Number(inputs.originalPrice) : undefined,
        discountedPrice: inputs.discountedPrice ? Number(inputs.discountedPrice) : undefined,
        inStock: true,
      };

      await userRequest.post("/products", productData);
      setUploading("Product created successfully!");

      setTimeout(() => {
        setSelectedImages([]);
        setInputs({ brand: "" });
        setBrandSearch("");
        setSelectedOptions({ concern: [], skintype: [], categories: [] });
        setSearchTerms({ concern: "", skintype: "", categories: "" });
        setUploading("Ready to upload");
      }, 1500);
    } catch (error) {
      console.error("Upload error:", error);
      setUploading("Upload failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 pb-4 border-b border-[#023020]/10">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.25em]">
            Dubois Admin Suite
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#023020]">
            Create New Product
          </h1>
        </div>

        <div className="bg-white rounded-sm shadow-xl border border-[#023020]/10 overflow-hidden">
          <form className="p-6 md:p-8" onSubmit={handleUpload}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* LEFT COLUMN */}
              <div className="space-y-6">
                <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#023020]/10">
                  <label className="block text-sm font-bold uppercase tracking-wider text-[#023020] mb-4">
                    Product Images ({selectedImages.length}/4) — WebP Optimized
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    {selectedImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image.preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-sm shadow"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1"
                        >
                          <FaTrash className="text-xs" />
                        </button>
                      </div>
                    ))}
                    {selectedImages.length < 4 && (
                      <label
                        htmlFor="file"
                        className="border-2 border-dashed border-[#023020]/25 rounded-sm h-24 flex flex-col items-center justify-center cursor-pointer hover:border-[#D4AF37]"
                      >
                        <FaPlus className="text-[#D4AF37] text-lg mb-1" />
                        <span className="text-xs text-[#023020]/70">Add Image</span>
                      </label>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="file"
                    multiple
                    accept="image/*"
                    onChange={imageChange}
                    className="hidden"
                  />
                  <div className="text-xs font-bold text-[#023020]">{uploading}</div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      name="title"
                      required
                      value={inputs.title || ""}
                      onChange={handleChange}
                      placeholder="Enter product name"
                      className="w-full px-4 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Description *
                    </label>
                    <div className="flex items-center gap-2 mb-2 p-2 bg-[#FAF9F6] border border-[#023020]/10 rounded-sm">
                      <button type="button" onClick={() => insertFormatting("bold")} className="p-1.5 hover:bg-gray-200 rounded"><FaBold className="text-xs" /></button>
                      <button type="button" onClick={() => insertFormatting("italic")} className="p-1.5 hover:bg-gray-200 rounded"><FaItalic className="text-xs" /></button>
                      <button type="button" onClick={() => insertFormatting("bullet")} className="p-1.5 hover:bg-gray-200 rounded"><FaListUl className="text-xs" /></button>
                      <button type="button" onClick={() => insertFormatting("number")} className="p-1.5 hover:bg-gray-200 rounded"><FaListOl className="text-xs" /></button>
                    </div>
                    <textarea
                      ref={textareaRef}
                      name="desc"
                      required
                      value={inputs.desc || ""}
                      onChange={handleChange}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          insertFormatting("newline");
                        }
                      }}
                      className="w-full px-4 py-2.5 border border-[#023020]/20 rounded-sm text-sm min-h-[130px] focus:outline-none focus:border-[#D4AF37]"
                      placeholder="Describe features, ingredients & benefits..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      What&apos;s in the Box
                    </label>
                    <input
                      type="text"
                      name="whatinbox"
                      value={inputs.whatinbox || ""}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-6">
                {/* Pricing */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Original Price (KES)
                    </label>
                    <input
                      type="number"
                      name="originalPrice"
                      value={inputs.originalPrice || ""}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Discounted Price (KES)
                    </label>
                    <input
                      type="number"
                      name="discountedPrice"
                      value={inputs.discountedPrice || ""}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Wholesale Price (KES)
                    </label>
                    <input
                      type="number"
                      name="wholesalePrice"
                      value={inputs.wholesalePrice || ""}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      Min Wholesale Qty
                    </label>
                    <input
                      type="number"
                      name="wholesaleMinimumQuantity"
                      value={inputs.wholesaleMinimumQuantity || ""}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* SEARCHABLE COSMETIC BRAND SELECTOR */}
                <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#023020]/10 space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020]">
                    Brand {inputs.brand && <span className="text-[#D4AF37]">— {inputs.brand}</span>}
                  </label>
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
                    <input
                      type="text"
                      placeholder="Search 80+ brands or type a custom brand..."
                      value={brandSearch}
                      onChange={(e) => setBrandSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div className="max-h-36 overflow-y-auto bg-white border border-[#023020]/15 rounded-sm">
                    {filteredBrands.map((b) => (
                      <div
                        key={b}
                        onClick={() => {
                          setInputs((prev) => ({ ...prev, brand: b }));
                          setBrandSearch("");
                        }}
                        className={`px-3 py-2 text-xs cursor-pointer border-b border-gray-100 last:border-b-0 ${
                          inputs.brand === b
                            ? "bg-[#023020] text-[#D4AF37] font-bold"
                            : "hover:bg-[#FAF9F6]"
                        }`}
                      >
                        {b}
                      </div>
                    ))}
                    {brandSearch.trim() &&
                      !filteredBrands.some(
                        (b) => b.toLowerCase() === brandSearch.trim().toLowerCase()
                      ) && (
                        <div
                          onClick={() => {
                            setInputs((prev) => ({
                              ...prev,
                              brand: brandSearch.trim(),
                            }));
                            setBrandSearch("");
                          }}
                          className="px-3 py-2 text-xs font-bold text-[#023020] bg-[#D4AF37]/20 cursor-pointer hover:bg-[#D4AF37]/30"
                        >
                          + Use custom brand: &quot;{brandSearch.trim()}&quot;
                        </div>
                      )}
                  </div>
                </div>

                {/* Video URL */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                    Video URL - YouTube (Optional)
                  </label>
                  <input
                    type="text"
                    name="video"
                    value={inputs.video || ""}
                    onChange={handleChange}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2.5 border border-[#023020]/20 rounded-sm text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Categories, Concern, Skin Type */}
                {["categories", "concern", "skintype"].map((field) => (
                  <div key={field}>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#023020] mb-1.5">
                      {field === "skintype" ? "Skin Type" : field}{" "}
                      <span className="text-[#D4AF37]">
                        ({selectedOptions[field].length} selected)
                      </span>
                    </label>
                    <div className="relative mb-2">
                      <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#023020]/40 text-xs" />
                      <input
                        type="text"
                        placeholder={`Search ${field}...`}
                        value={searchTerms[field]}
                        onChange={(e) =>
                          setSearchTerms((prev) => ({
                            ...prev,
                            [field]: e.target.value,
                          }))
                        }
                        className="w-full pl-9 pr-4 py-2 border border-[#023020]/20 rounded-sm text-xs focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div className="max-h-32 overflow-y-auto border border-[#023020]/15 rounded-sm mb-2">
                      {getFilteredOptions(field).map((option) => (
                        <div
                          key={option}
                          onClick={() => handleSelectChange(field, option)}
                          className="px-3 py-1.5 text-xs hover:bg-[#FAF9F6] cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          {option}
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedOptions[field].map((option) => (
                        <span
                          key={option}
                          className="inline-flex items-center gap-1.5 bg-[#023020] text-[#D4AF37] px-2.5 py-1 rounded-sm text-[11px] font-bold"
                        >
                          {option}
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(field, option)}
                          >
                            <FaTrash className="text-[9px]" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={
                    uploading.includes("Uploading") ||
                    uploading.includes("Finalizing")
                  }
                  className="w-full bg-[#023020] text-[#D4AF37] py-4 rounded-sm font-bold text-xs uppercase tracking-widest hover:bg-[#05402a] transition-all disabled:opacity-50 shadow-lg"
                >
                  {uploading.includes("Uploading") ||
                  uploading.includes("Finalizing")
                    ? "Creating Product..."
                    : "Create Product"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewProduct;