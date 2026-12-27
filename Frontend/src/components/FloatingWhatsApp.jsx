import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";

const playChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Two-tone soft notification chime
    const notes = [
      { freq: 660, start: 0, duration: 0.14 },
      { freq: 880, start: 0.1, duration: 0.22 },
    ];

    notes.forEach(({ freq, start, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.15, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + start + duration);
    });
  } catch (err) {
    // Ignore audio errors if the browser blocks sound
  }
};

const FloatingWhatsApp = () => {
  const [showTooltip, setShowTooltip] = useState(false);

  const phoneNumber = "254727632051";
  const message =
    "Hi Dubois Beauty! I need some help with skincare products or placing an order.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    message
  )}`;

  // Scenario 1: Play once gently on the user's first interaction with the page
  useEffect(() => {
    const alreadyPlayed = sessionStorage.getItem("db_wa_chime_played");
    if (alreadyPlayed) return;

    const handleFirstInteraction = () => {
      playChime();
      setShowTooltip(true);
      sessionStorage.setItem("db_wa_chime_played", "true");

      // Auto-hide the attention tooltip after 6 seconds
      setTimeout(() => setShowTooltip(false), 6000);

      // Remove listeners so it only triggers once
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("scroll", handleFirstInteraction);
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });
    window.addEventListener("scroll", handleFirstInteraction, { once: true, passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("scroll", handleFirstInteraction);
    };
  }, []);

  // Scenario 2: Play whenever the user clicks the WhatsApp button
  const handleButtonClick = () => {
    playChime();
  };

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleButtonClick}
      aria-label="Chat with Dubois Beauty on WhatsApp"
      className="fixed bottom-6 right-6 z-50 group flex items-center gap-3"
    >
      {/* Tooltip Pill (auto-appears on first interaction + on hover) */}
      <span
        className={`bg-[#023020] text-[#D4AF37] border border-[#D4AF37]/40 px-4 py-2 rounded-full text-xs font-bold tracking-wide shadow-xl transition-all duration-300 ${
          showTooltip
            ? "opacity-100 translate-x-0"
            : "hidden sm:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
        }`}
      >
        Need help? Chat with us
      </span>

      {/* Large Floating WhatsApp Circle */}
      <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-[#25D366] text-white shadow-[0_8px_25px_rgba(37,211,102,0.45)] hover:bg-[#1ebe5d] hover:scale-110 transition-all duration-300">
        <span className="absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-40 animate-ping" />
        <FaWhatsapp className="relative text-3xl sm:text-4xl" />
      </div>
    </a>
  );
};

export default FloatingWhatsApp;