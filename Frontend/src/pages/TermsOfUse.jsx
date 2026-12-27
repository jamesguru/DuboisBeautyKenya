import { Link } from "react-router-dom";
import { FaArrowLeft, FaFileContract, FaExclamationTriangle } from "react-icons/fa";

const TermsOfUse = () => {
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
            <FaFileContract /> Service Agreement
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold mb-3">
            Terms of Use
          </h1>
          <p className="text-sm text-white/75">
            Effective Date: December 27, 2026 &nbsp;|&nbsp; Dubois Beauty Kenya
          </p>
        </div>

        {/* Terms Body */}
        <div className="bg-white rounded-sm shadow-md border border-[#023020]/10 p-6 md:p-10 space-y-8 text-sm text-[#023020]/85 leading-relaxed">
          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using <strong>duboisbeauty.co.ke</strong>,
              purchasing products or bundles, generating a 7-Day Skincare
              Timetable, or submitting photos to the Dubois Beauty Skin Clinic,
              you agree to these Terms of Use and our{" "}
              <Link
                to="/privacy"
                className="text-[#023020] font-bold underline hover:text-[#D4AF37]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="bg-[#FFF8E6] border border-[#D4AF37] p-5 rounded-sm">
            <h2 className="text-base font-serif font-bold text-[#7A4A00] mb-2 flex items-center gap-2">
              <FaExclamationTriangle className="text-[#D4AF37]" /> 2. Skincare
              Timetable &amp; Photo Assessment Disclaimer
            </h2>
            <p className="text-[#2A220F]">
              Our automated <strong>7-Day Skincare Timetable</strong> and
              paid <strong>Skin Clinic Photo Assessment (KES 350)</strong>{" "}
              provide cosmetic routine guidance and visual estimates only.{" "}
              <strong>They are not a medical diagnosis, prescription, or
              substitute for a qualified dermatologist.</strong> If you have
              severe, painful, persistent, or worsening skin conditions, please
              consult a licensed medical professional. Always patch test new
              products before full-face application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              3. User Submissions, Photos &amp; Consent
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                When you upload photos to the Skin Clinic or enter details into
                the timetable generator, you confirm the photos and information
                belong to you and are accurate to the best of your knowledge.
              </li>
              <li>
                You grant Dubois Beauty Kenya permission to store and process
                your submitted data and photos to prepare your personalized
                report, recommend suitable products/bundles, and follow up with
                you on WhatsApp or email.
              </li>
              <li>
                You agree that we may use your contact details and skin profile
                for personalized marketing updates unless you opt out as
                described in our Privacy Policy. Your facial photos will never
                be posted publicly for marketing without your separate consent.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              4. Orders, Pricing &amp; Payments
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                All prices are listed in Kenyan Shillings (<strong>KES</strong>)
                and are subject to change without prior notice.
              </li>
              <li>
                Where wholesale pricing is enabled on a product, the wholesale
                rate applies automatically only when the minimum required
                quantity is met.
              </li>
              <li>
                The <strong>KES 350 Skin Photo Assessment fee</strong> covers a
                personal human review of your submitted photos and delivery of
                your custom PDF report, and is non-refundable once the review
                has started or the report has been delivered.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              5. Intellectual Property
            </h2>
            <p>
              All content on this site—including the Dubois Beauty name, DB
              logo, custom skincare timetables, PDF reports, product photos,
              descriptions, and design—belongs to Dubois Beauty Kenya and may
              not be copied, resold, or redistributed without our written
              permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[#023020] mb-2 border-b border-[#D4AF37]/40 pb-2">
              6. Changes &amp; Governing Law
            </h2>
            <p>
              We may update these Terms of Use from time to time. Continued use
              of our website means you accept the updated terms. These terms are
              governed by the laws of the <strong>Republic of Kenya</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUse;