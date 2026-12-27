import { Link } from "react-router-dom";
import { FaArrowLeft, FaShieldAlt, FaLock, FaCamera, FaEnvelope } from "react-icons/fa";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] pt-28 pb-20 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#023020] hover:text-[#D4AF37] transition mb-6"
        >
          <FaArrowLeft /> Back to Home
        </Link>

        {/* Header Card */}
        <div className="bg-[#023020] text-white p-8 md:p-12 rounded-sm border-b-4 border-[#D4AF37] shadow-xl mb-10">
          <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-bold uppercase tracking-[0.25em] mb-3">
            <FaShieldAlt /> Legal &amp; Data Protection
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold mb-3">
            Privacy Policy
          </h1>
          <p className="text-sm text-white/75">
            Effective Date: December 27, 2026 &nbsp;|&nbsp; Dubois Beauty Kenya
          </p>
        </div>

        {/* Policy Body */}
        <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 p-6 md:p-10 space-y-8 text-sm text-[#023020]/85 leading-relaxed">
          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              1. Who We Are
            </h2>
            <p>
              Dubois Beauty Kenya (“we,” “our,” or “us”) operates{" "}
              <strong>duboisbeauty.co.ke</strong>, an online skincare and
              cosmetics store and consultation platform based in Nairobi, Kenya.
              This Privacy Policy explains how we collect, use, store, and
              protect your personal information in line with the{" "}
              <strong>Kenya Data Protection Act, 2019</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-3 border-b border-[#D4AF37]/40 pb-2">
              2. Information We Collect
            </h2>
            <p className="mb-3">
              We collect information you directly provide when shopping,
              creating a routine, or requesting a personal skin review:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Account &amp; Order Details:</strong> Name, email
                address, phone/WhatsApp number, delivery address, and purchase
                history.
              </li>
              <li>
                <strong>7-Day Skincare Timetable Data:</strong> When you use our
                free automated timetable generator, we collect the skin profile
                details you enter—such as your age range, skin type, skin
                concerns (e.g., acne, hyperpigmentation, dryness), and contact
                details if you choose to save or receive your PDF chart.
              </li>
              <li>
                <strong className="inline-flex items-center gap-1.5">
                  <FaCamera className="text-[#D4AF37]" /> Skin Clinic Facial
                  Photos &amp; Intake Questionnaire:
                </strong>{" "}
                When you upload photos of your face for a personal Skin Clinic
                assessment (KES 350), we collect those images along with your
                6-question intake answers (1-hour wash test, sensitivity,
                concerns, current products/hair oils, age range, allergies, and
                safety checks such as pregnancy/breastfeeding or prescription
                cream use).
              </li>
              <li>
                <strong>Payment Information:</strong> Assessment and order
                payments are processed securely via{" "}
                <strong>Pesapal / M-Pesa</strong>. We do not store your card
                numbers or M-Pesa PIN.
              </li>
              <li>
                <strong>Technical &amp; Usage Data:</strong> Device type,
                browser information, pages viewed, and cookies/analytics used to
                improve our website experience.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-3 border-b border-[#D4AF37]/40 pb-2">
              3. How We Use Your Information (Including Marketing)
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                To generate your personalized{" "}
                <strong>7-Day Skincare Timetable</strong> and branded PDF
                reports.
              </li>
              <li>
                To review your uploaded facial photos and questionnaire answers
                so our team can deliver your custom assessment report and
                follow-up guidance via WhatsApp and email.
              </li>
              <li>
                To process orders, verify payments, arrange deliveries, and
                provide customer support.
              </li>
              <li>
                <strong>Marketing, Recommendations &amp; Promotions:</strong> We
                may use your contact details, skin profile (from your timetable
                or assessment), and purchase history to send you relevant
                skincare tips, personalized product/bundle recommendations, restock
                alerts, and promotional offers via WhatsApp, SMS, or email.
              </li>
              <li>
                <strong>Photo Privacy:</strong> We will{" "}
                <strong>not</strong> publish your uploaded facial photos on
                social media, ads, or our website as before/after marketing
                without your explicit separate permission.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2 flex items-center gap-2">
              <FaLock className="text-[#D4AF37] text-base" /> 4. Storage &amp;
              Third-Party Services
            </h2>
            <p>
              We use trusted third-party providers to run our platform securely,
              including <strong>Cloudinary</strong> (for storing uploaded
              product and skin assessment photos),{" "}
              <strong>Pesapal / M-Pesa</strong> (for payment processing), and{" "}
              <strong>WhatsApp / Email</strong> (for delivering your reports and
              order updates). We do not sell your personal information to third
              parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              5. Your Rights &amp; Opt-Out Choices
            </h2>
            <p className="mb-2">
              Under Kenyan data protection law, you have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Request access to or a copy of the personal data we hold about you.</li>
              <li>Ask us to correct inaccurate or outdated details.</li>
              <li>
                Request deletion of your uploaded Skin Clinic facial photos,
                assessment notes, or account information.
              </li>
              <li>
                <strong>Opt out of marketing messages</strong> at any time by
                replying &ldquo;STOP&rdquo; on WhatsApp or contacting us directly.
              </li>
            </ul>
          </section>

          <section className="bg-[#FAF9F6] p-6 rounded-sm border border-[#D4AF37]/40">
            <h2 className="text-lg font-serif font-bold text-[#023020] mb-2 flex items-center gap-2">
              <FaEnvelope className="text-[#D4AF37]" /> 6. Contact Us
            </h2>
            <p>
              For any privacy questions, data deletion requests, or marketing
              opt-outs, reach out to:
            </p>
            <p className="mt-2 font-semibold text-[#023020]">
              Dubois Beauty Kenya &bull; Nairobi, Kenya
              <br />
              WhatsApp / Phone: 0727 632 051
              <br />
              Website: duboisbeauty.co.ke
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;