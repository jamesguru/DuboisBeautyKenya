import React, { useState, useRef, useEffect } from 'react';
import { 
  FaUpload, FaCamera, FaCheckCircle, FaArrowRight, 
  FaImages, FaShieldAlt, FaClipboardCheck,
  FaSpinner, FaExclamationTriangle, FaDownload,
  FaFilePdf, FaRegClock, FaRegLightbulb, FaRegClipboard,
  FaUser, FaEnvelope, FaPhone, FaRegUser, FaRegCalendar
} from 'react-icons/fa';
import axios from "axios";
import jsPDF from 'jspdf';

const SkinClinic = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [aiAnalysisStatus, setAiAnalysisStatus] = useState("");
  const [aiAnalysisComplete, setAiAnalysisComplete] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  const resultsRef = useRef(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    skin_illness_location: 'face',
    symptoms_duration: '',
    symptoms_details: '',
    symptoms_change_over_time: ''
  });

  const [patientInfo, setPatientInfo] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: ''
  });

  // ScanSkinAI API Key and URL
  const API_KEY = 'QI_OslrZrTTZ7FdOPhFtp54ahxdjFYO-tI71cc5IbkQ';
  const API_URL = 'https://scanskinai.aihealthpred.com/api/detect/';

  const bodyLocations = [
    'face', 'neck', 'chest', 'back', 'shoulder', 'arm', 
    'hand', 'leg', 'thigh', 'foot', 'scalp', 'other'
  ];

  const durationOptions = [
    'Less than 1 week',
    '1-2 weeks',
    '2-4 weeks',
    '1-3 months',
    '3-6 months',
    '6-12 months',
    'More than 1 year',
    'Unknown'
  ];

  const changeOptions = [
    'No change',
    'Increasing in size',
    'Decreasing in size',
    'Changing color',
    'Changing shape',
    'Bleeding',
    'Itching',
    'Painful',
    'Unknown'
  ];

  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];

  // Convert image to JPG format
  const convertToJPG = (file, maxWidth = 800, quality = 0.85) => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        try {
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth) {
            const ratio = maxWidth / width;
            width = maxWidth;
            height = height * ratio;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            resolve(blob);
          }, 'image/jpeg', quality);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  const handleImageChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
      
      try {
        const jpgBlob = await convertToJPG(file);
        setSelectedImage({
          originalFile: file,
          jpgBlob: jpgBlob,
          preview: preview,
          name: file.name
        });
        setAiAnalysisComplete(false);
        setScanResult(null);
        setShowResults(false);
        setSubmitSuccess(false);
        setSubmitError(null);
        setAiAnalysisStatus("Image ready for analysis");
      } catch (error) {
        console.error('Error converting image:', error);
        alert('Failed to process image. Please try again.');
      }
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(null);
    setPreviewUrl(null);
    setScanResult(null);
    setAiAnalysisComplete(false);
    setShowResults(false);
    setSubmitSuccess(false);
    setSubmitError(null);
    setAiAnalysisStatus("");
  };

  const scanImageWithAI = async () => {
    if (!selectedImage) {
      alert('Please upload a clinical image first');
      return;
    }

    setIsLoading(true);
    setAiAnalysisStatus("Preparing image for AI analysis...");
    setShowResults(false);
    setSubmitSuccess(false);
    setSubmitError(null);
    
    try {
      const formData = new FormData();
      
      const file = new File(
        [selectedImage.jpgBlob], 
        `scan_${Date.now()}.jpg`, 
        { type: 'image/jpeg' }
      );
      
      formData.append('input_image', file);
      formData.append('skin_illness_location', formData.skin_illness_location);
      
      if (formData.symptoms_duration) {
        formData.append('symptoms_duration', formData.symptoms_duration);
      }
      if (formData.symptoms_details) {
        formData.append('symptoms_details', formData.symptoms_details);
      }
      if (formData.symptoms_change_over_time) {
        formData.append('symptoms_change_over_time', formData.symptoms_change_over_time);
      }

      setAiAnalysisStatus(`Analyzing image with ScanSkinAI...`);

      const response = await axios.post(
        API_URL,
        formData,
        {
          headers: {
            'X-API-KEY': API_KEY,
            'Content-Type': 'multipart/form-data',
          },
          timeout: 30000,
        }
      );
      
      console.log('ScanSkinAI Response:', response.data);
      
      setScanResult(response.data);
      setAiAnalysisComplete(true);
      setAiAnalysisStatus("Analysis complete!");
      setShowResults(true);
      
    } catch (error) {
      console.error('ScanSkinAI API error:', error);
      
      let errorMessage = 'Analysis failed. ';
      
      if (error.code === 'ENOTFOUND' || error.message.includes('Could not resolve host')) {
        errorMessage = 'Cannot reach the ScanSkinAI server. Please check your internet connection.';
      } else if (error.response) {
        errorMessage += `Server error (${error.response.status}): ${error.response.data?.message || error.response.data?.detail || 'Unknown error'}`;
        console.error('Response data:', error.response.data);
      } else if (error.request) {
        errorMessage += 'No response from server. Please check your connection.';
      } else {
        errorMessage += error.message;
      }
      
      setAiAnalysisStatus(`Error: ${errorMessage}`);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const resetAnalysis = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(null);
    setPreviewUrl(null);
    setScanResult(null);
    setAiAnalysisComplete(false);
    setShowResults(false);
    setSubmitSuccess(false);
    setSubmitError(null);
    setIsLoading(false);
    setFormData({
      skin_illness_location: 'face',
      symptoms_duration: '',
      symptoms_details: '',
      symptoms_change_over_time: ''
    });
    setPatientInfo({
      name: '',
      email: '',
      phone: '',
      age: '',
      gender: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePatientInfoChange = (e) => {
    const { name, value } = e.target;
    setPatientInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.startsWith('0')) {
      value = '254' + value.slice(1);
    }
    if (!value.startsWith('254') && value.length > 0) {
      value = '254' + value;
    }
    if (value.length > 12) {
      value = value.slice(0, 12);
    }
    setPatientInfo(prev => ({ ...prev, phone: value }));
  };

  // Submit patient information to backend (optional)
  const submitPatientInfo = async () => {
    // Validate required fields
    if (!patientInfo.name || !patientInfo.email || !patientInfo.phone) {
      alert('Please fill in your name, email, and phone number');
      return;
    }

    if (!patientInfo.phone.startsWith('254') || patientInfo.phone.length !== 12) {
      alert('Please enter a valid Kenyan phone number (format: 254XXXXXXXXX)');
      return;
    }

    if (!patientInfo.email.includes('@') || !patientInfo.email.includes('.')) {
      alert('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare data for backend
      const submissionData = {
        patient: patientInfo,
        analysis: {
          result: scanResult,
          image: previewUrl,
          location: formData.skin_illness_location,
          symptoms: {
            duration: formData.symptoms_duration,
            details: formData.symptoms_details,
            change: formData.symptoms_change_over_time
          }
        },
        timestamp: new Date().toISOString()
      };

      // Replace this with your actual backend endpoint
      // const response = await userRequest.post("/clinic/patients", submissionData);
      
      // Simulate backend submission (replace with actual API call)
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Submitting to backend:', submissionData);
      
      setSubmitSuccess(true);
      setAiAnalysisStatus("Patient information submitted successfully!");
      
      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
      
    } catch (error) {
      console.error('Submission error:', error);
      setSubmitError(error.response?.data?.message || error.message || 'Submission failed. Please try again.');
      setAiAnalysisStatus("Submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Download PDF with results and image
  const downloadPDF = async () => {
    if (!scanResult || !selectedImage) return;
    
    try {
      setAiAnalysisStatus("Generating PDF...");
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPos = margin;
      
      const checkPageBreak = (needed) => {
        if (yPos + needed > pageHeight - margin) {
          pdf.addPage();
          yPos = margin;
          return true;
        }
        return false;
      };
      
      // Title
      pdf.setFontSize(20);
      pdf.setTextColor(2, 48, 32);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Dubois Skin Clinic', pageWidth / 2, yPos, { align: 'center' });
      yPos += 10;
      
      pdf.setFontSize(12);
      pdf.setTextColor(212, 175, 55);
      pdf.setFont('helvetica', 'normal');
      pdf.text('AI Dermatological Analysis Report', pageWidth / 2, yPos, { align: 'center' });
      yPos += 10;
      
      pdf.setDrawColor(212, 175, 55);
      pdf.setLineWidth(0.5);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 8;
      
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Report Date: ${new Date().toLocaleString()}`, margin, yPos);
      yPos += 8;
      
      // Image
      if (previewUrl) {
        try {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = previewUrl;
          
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
          
          if (img.complete && img.naturalWidth > 0) {
            const imgWidth = pageWidth - (margin * 2);
            const imgHeight = (img.naturalHeight / img.naturalWidth) * imgWidth;
            const maxImgHeight = 100;
            
            let finalImgHeight = imgHeight;
            if (imgHeight > maxImgHeight) {
              finalImgHeight = maxImgHeight;
            }
            
            checkPageBreak(finalImgHeight + 8);
            
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const imgData = canvas.toDataURL('image/jpeg', 0.8);
            
            pdf.addImage(imgData, 'JPEG', margin, yPos, imgWidth, finalImgHeight);
            yPos += finalImgHeight + 8;
          }
        } catch (err) {
          console.error('Image loading error:', err);
        }
      }
      
      // Prediction Result
      checkPageBreak(15);
      pdf.setFontSize(14);
      pdf.setTextColor(2, 48, 32);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Prediction Result', margin, yPos);
      yPos += 8;
      
      const result = scanResult.result || scanResult.prediction || scanResult.classification || 'No prediction';
      const confidence = scanResult.confidence || 0;
      
      pdf.setFontSize(18);
      pdf.setTextColor(212, 175, 55);
      pdf.setFont('helvetica', 'bold');
      pdf.text(result, margin, yPos);
      yPos += 8;
      
      if (confidence) {
        pdf.setFontSize(12);
        pdf.setTextColor(100, 100, 100);
        pdf.setFont('helvetica', 'normal');
        yPos += 6;
      }
      
      // Summary
      if (scanResult.summary) {
        checkPageBreak(15);
        pdf.setFontSize(12);
        pdf.setTextColor(2, 48, 32);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Summary', margin, yPos);
        yPos += 6;
        
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        pdf.setFont('helvetica', 'normal');
        
        const summaryLines = pdf.splitTextToSize(scanResult.summary, pageWidth - (margin * 2));
        checkPageBreak(summaryLines.length * 5 + 10);
        pdf.text(summaryLines, margin, yPos);
        yPos += summaryLines.length * 5 + 6;
      }
      
      // Patient Information (if provided)
      const hasPatientInfo = patientInfo.name || patientInfo.email || patientInfo.phone;
      if (hasPatientInfo) {
        checkPageBreak(15);
        pdf.setFontSize(12);
        pdf.setTextColor(2, 48, 32);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Patient Information', margin, yPos);
        yPos += 6;
        
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        pdf.setFont('helvetica', 'normal');
        
        if (patientInfo.name) {
          pdf.text(`Name: ${patientInfo.name}`, margin, yPos);
          yPos += 5;
        }
        if (patientInfo.email) {
          pdf.text(`Email: ${patientInfo.email}`, margin, yPos);
          yPos += 5;
        }
        if (patientInfo.phone) {
          pdf.text(`Phone: ${patientInfo.phone}`, margin, yPos);
          yPos += 5;
        }
        if (patientInfo.age) {
          pdf.text(`Age: ${patientInfo.age}`, margin, yPos);
          yPos += 5;
        }
        if (patientInfo.gender) {
          pdf.text(`Gender: ${patientInfo.gender}`, margin, yPos);
          yPos += 5;
        }
        yPos += 2;
      }
      
      // Body Location
      if (formData.skin_illness_location) {
        checkPageBreak(10);
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Body Location: ${formData.skin_illness_location}`, margin, yPos);
        yPos += 6;
      }
      
      if (formData.symptoms_duration) {
        pdf.text(`Symptoms Duration: ${formData.symptoms_duration}`, margin, yPos);
        yPos += 6;
      }
      
      if (formData.symptoms_change_over_time) {
        pdf.text(`Symptoms Change: ${formData.symptoms_change_over_time}`, margin, yPos);
        yPos += 6;
      }
      
      // Footer
      checkPageBreak(15);
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.setFont('helvetica', 'italic');
      const footerText = '';
      const footerLines = pdf.splitTextToSize(footerText, pageWidth - (margin * 2));
      pdf.text(footerLines, margin, pageHeight - margin - (footerLines.length * 3));
      
      const fileName = `Skin_Analysis_${new Date().toISOString().slice(0, 10)}.pdf`;
      pdf.save(fileName);
      
      setAiAnalysisStatus("PDF downloaded successfully!");
      
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF. Please try again.');
      setAiAnalysisStatus("Error generating PDF");
    }
  };

  // Render results
  const renderResults = () => {
    if (!scanResult) return null;
    
    const result = scanResult.result || scanResult.prediction || scanResult.classification || 'No prediction';
    const confidence = scanResult.confidence || 0;
    const summary = scanResult.summary || '';
    const discordant = scanResult.discordant || false;
    
    return (
      <div ref={resultsRef} className="space-y-6">
        <div className="text-center">
          <h3 className="text-sm font-black tracking-widest text-[#D4AF37] uppercase mb-2">Analysis Results</h3>
          <div className="w-12 h-0.5 bg-[#D4AF37] mx-auto"></div>
        </div>
        
        <div className="bg-gradient-to-r from-[#023020] to-[#05402a] text-white p-6 rounded-sm shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">Prediction</p>
              <h2 className="text-3xl md:text-4xl font-serif mt-2">{result}</h2>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">Confidence</p>
              <p className="text-3xl md:text-4xl font-bold text-[#D4AF37]">{confidence}%</p>
            </div>
          </div>
          
          {discordant && (
            <div className="mt-3 bg-yellow-500/20 border border-yellow-500/50 p-2 rounded-sm">
              <p className="text-xs text-yellow-200">⚠️ Discordant result - Please consult a healthcare provider</p>
            </div>
          )}
        </div>
        
        {summary && (
          <div className="bg-[#fcfaf7] border border-[#023020]/10 p-6 rounded-sm">
            <div className="flex items-start gap-3">
              <FaRegClipboard className="text-[#D4AF37] text-xl mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-[10px] font-black tracking-widest text-[#023020] uppercase mb-2">Clinical Summary</h4>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {summary}
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="grid md:grid-cols-2 gap-4">
          {formData.skin_illness_location && (
            <div className="bg-white border border-[#023020]/10 p-4 rounded-sm">
              <p className="text-[8px] font-black tracking-widest text-[#023020]/50 uppercase">Body Location</p>
              <p className="text-sm font-serif text-[#023020] mt-1 capitalize">
                {formData.skin_illness_location}
              </p>
            </div>
          )}
          
          {formData.symptoms_duration && (
            <div className="bg-white border border-[#023020]/10 p-4 rounded-sm">
              <p className="text-[8px] font-black tracking-widest text-[#023020]/50 uppercase">Symptoms Duration</p>
              <p className="text-sm font-serif text-[#023020] mt-1">
                {formData.symptoms_duration}
              </p>
            </div>
          )}
          
          {formData.symptoms_change_over_time && (
            <div className="bg-white border border-[#023020]/10 p-4 rounded-sm">
              <p className="text-[8px] font-black tracking-widest text-[#023020]/50 uppercase">Change Over Time</p>
              <p className="text-sm font-serif text-[#023020] mt-1">
                {formData.symptoms_change_over_time}
              </p>
            </div>
          )}
          
          {formData.symptoms_details && (
            <div className="bg-white border border-[#023020]/10 p-4 rounded-sm">
              <p className="text-[8px] font-black tracking-widest text-[#023020]/50 uppercase">Additional Details</p>
              <p className="text-sm font-serif text-[#023020] mt-1">
                {formData.symptoms_details}
              </p>
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-[#023020]/10">
          <button
            onClick={downloadPDF}
            className="flex-1 min-w-[140px] bg-[#D4AF37] text-[#023020] py-3 px-4 font-bold text-[10px] tracking-widest uppercase hover:bg-[#c5a032] transition-all shadow-md flex items-center justify-center gap-2"
          >
            <FaFilePdf /> Download PDF
          </button>
          <button
            onClick={() => {
              const dataStr = JSON.stringify(scanResult, null, 2);
              const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
              const linkElement = document.createElement('a');
              linkElement.setAttribute('href', dataUri);
              linkElement.setAttribute('download', `skin_analysis_${Date.now()}.json`);
              linkElement.click();
            }}
            className="flex-1 min-w-[140px] border border-[#023020]/20 text-[#023020] py-3 px-4 font-bold text-[10px] tracking-widest uppercase hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <FaDownload /> Download JSON
          </button>
          <button
            onClick={resetAnalysis}
            className="flex-1 min-w-[140px] bg-[#023020] text-[#D4AF37] py-3 px-4 font-bold text-[10px] tracking-widest uppercase hover:bg-[#05402a] transition-all shadow-md flex items-center justify-center gap-2"
          >
            <FaArrowRight /> New Analysis
          </button>
        </div>
      </div>
    );
  };

  // Check if we're in the "waiting for results" state
  const isWaitingForResults = isLoading || (aiAnalysisComplete && !showResults);

  return (
    <div className="min-h-screen bg-white relative overflow-hidden py-12 sm:py-24 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h4 className="text-[#D4AF37] font-bold tracking-[0.4em] text-[10px] uppercase mb-4">AI Diagnostic Suite</h4>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#023020] mb-4">
            The Dubois <span className="italic text-[#D4AF37]">Skin Clinic</span>
          </h1>
          <div className="w-24 h-[1px] bg-[#D4AF37] mx-auto mb-4 opacity-40" />
          
          <div className="inline-block bg-[#023020] text-[#D4AF37] px-5 py-2 rounded-sm border border-[#D4AF37]/30 shadow-lg">
            <span className="text-[9px] font-bold tracking-[0.2em] uppercase flex items-center justify-center">
              <FaShieldAlt className="mr-2" />
              AI-Powered Dermatological Analysis
            </span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Left Column - Main Analysis */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-[#023020]/10 p-6 md:p-8 shadow-xl rounded-sm">
              
              {/* Upload Section */}
              <div className="text-center mb-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="relative">
                    <FaCamera className="text-[#023020] text-3xl" />
                    <div className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-[#D4AF37]'}`}></div>
                  </div>
                </div>
                <h2 className="text-xl md:text-2xl font-serif text-[#023020] mb-2">
                  {showResults ? 'Analysis Complete' : 'Upload Clinical Image'}
                </h2>
                {!showResults && !isWaitingForResults && (
                  <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
                    Upload a clinical image for AI dermatological analysis
                  </p>
                )}
                {isWaitingForResults && (
                  <p className="text-[#D4AF37] text-sm max-w-md mx-auto leading-relaxed">
                    ⏳ Analyzing your image... Results coming soon!
                  </p>
                )}
              </div>

              {/* Image Preview */}
              {previewUrl && !showResults && (
                <div className="mb-6">
                  <div className="relative max-w-xs mx-auto">
                    <img 
                      src={previewUrl} 
                      alt="Clinical image" 
                      className="w-full h-auto border border-[#023020]/10 rounded-sm"
                    />
                    {!isLoading && !aiAnalysisComplete && (
                      <button
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-[#023020] text-[#D4AF37] rounded-full w-6 h-6 flex items-center justify-center text-sm shadow-md border border-[#D4AF37]/20 hover:bg-[#05402a] transition-all"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Results Display */}
              {showResults && scanResult && renderResults()}

              {/* Form Fields - Only show when not showing results */}
              {!showResults && !isWaitingForResults && (
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-[9px] font-black tracking-widest text-[#023020]/50 uppercase mb-2">
                      Skin Illness Location <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="skin_illness_location"
                      value={formData.skin_illness_location}
                      onChange={handleInputChange}
                      className="w-full border border-[#023020]/10 p-3 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isLoading}
                    >
                      {bodyLocations.map(location => (
                        <option key={location} value={location}>
                          {location.charAt(0).toUpperCase() + location.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black tracking-widest text-[#023020]/50 uppercase mb-2">
                      Symptoms Duration
                    </label>
                    <select
                      name="symptoms_duration"
                      value={formData.symptoms_duration}
                      onChange={handleInputChange}
                      className="w-full border border-[#023020]/10 p-3 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isLoading}
                    >
                      <option value="">Select duration...</option>
                      {durationOptions.map(duration => (
                        <option key={duration} value={duration}>
                          {duration}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black tracking-widest text-[#023020]/50 uppercase mb-2">
                      Symptoms Change Over Time
                    </label>
                    <select
                      name="symptoms_change_over_time"
                      value={formData.symptoms_change_over_time}
                      onChange={handleInputChange}
                      className="w-full border border-[#023020]/10 p-3 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isLoading}
                    >
                      <option value="">Select change...</option>
                      {changeOptions.map(change => (
                        <option key={change} value={change}>
                          {change}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black tracking-widest text-[#023020]/50 uppercase mb-2">
                      Symptoms Details (Optional)
                    </label>
                    <textarea
                      name="symptoms_details"
                      value={formData.symptoms_details}
                      onChange={handleInputChange}
                      rows={2}
                      className="w-full border border-[#023020]/10 p-3 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-gray-300"
                      placeholder="Describe any additional symptoms (e.g., itching, bleeding, pain, etc.)"
                      disabled={isLoading}
                    />
                  </div>
                </div>
              )}

              {/* Upload Button */}
              {!showResults && !isWaitingForResults && (
                <div className="border-2 border-dashed border-[#D4AF37]/30 rounded-sm p-6 mb-6 bg-[#fcfaf7]/50">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || !!selectedImage}
                    className="w-full bg-[#023020] text-[#D4AF37] py-3 px-6 font-bold text-[10px] tracking-[0.3em] uppercase hover:bg-[#05402a] transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-md flex items-center justify-center group"
                  >
                    <FaUpload className="mr-3 text-xs" />
                    {selectedImage ? 'Image Uploaded ✓' : 'Select Image for Analysis'}
                  </button>

                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageChange} 
                    accept="image/*" 
                    className="hidden" 
                    disabled={isLoading || !!selectedImage}
                  />
                  <p className="text-[8px] text-[#023020]/40 font-bold uppercase tracking-widest text-center mt-3">
                    JPG, PNG • Max 10MB • Single image
                  </p>
                </div>
              )}

              {/* Status */}
              {aiAnalysisStatus && (
                <div className={`mb-6 p-3 border rounded-sm flex items-center ${
                  aiAnalysisComplete && !isLoading ? 'bg-green-50 border-green-200' : 
                  aiAnalysisStatus.includes('Error') ? 'bg-red-50 border-red-200' :
                  'bg-[#023020]/5 border-[#D4AF37]/20'
                }`}>
                  {isLoading && <div className="animate-spin rounded-full h-3 w-3 border-2 border-[#D4AF37] border-t-transparent mr-3"></div>}
                  {aiAnalysisComplete && !isLoading && <FaCheckCircle className="text-green-500 mr-3" />}
                  {aiAnalysisStatus.includes('Error') && <FaExclamationTriangle className="text-red-500 mr-3" />}
                  <span className={`text-[10px] font-mono ${
                    aiAnalysisComplete && !isLoading ? 'text-green-700' : 
                    aiAnalysisStatus.includes('Error') ? 'text-red-700' :
                    'text-[#023020]'
                  }`}>
                    {aiAnalysisStatus}
                  </span>
                </div>
              )}

              {/* Analyze Button */}
              {!showResults && !isWaitingForResults && (
                <button
                  onClick={scanImageWithAI}
                  disabled={!selectedImage || isLoading}
                  className="w-full bg-[#D4AF37] text-[#023020] py-3 px-6 font-bold text-[10px] tracking-[0.3em] uppercase hover:bg-[#c5a032] transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-md flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <FaShieldAlt />
                      Run AI Analysis
                    </>
                  )}
                </button>
              )}

              {/* Analysis Progress Indicator */}
              {isLoading && (
                <div className="mt-4 p-4 bg-[#023020]/5 border border-[#D4AF37]/20 rounded-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#023020] font-bold">Analyzing your image...</span>
                    <span className="text-xs text-[#D4AF37]">Processing</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-[#D4AF37] h-1.5 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                  </div>
                  <p className="text-[9px] text-gray-400 mt-2 font-mono">
                    This may take a few moments
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Optional Patient Information */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-[#023020]/10 p-6 shadow-xl rounded-sm sticky top-6">
              <div className="flex items-center gap-3 mb-6">
                <FaUser className="text-[#D4AF37] text-xl" />
                <h3 className="text-sm font-serif text-[#023020]">Patient Information</h3>
                <span className="ml-auto text-[8px] font-bold tracking-widest text-[#023020]/30 uppercase">Optional</span>
              </div>
              
              <p className="text-[10px] text-gray-400 mb-4 leading-relaxed">
                Fill in your details to receive your analysis results via email. This is completely optional.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-[8px] font-black tracking-widest text-[#023020]/50 uppercase mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <FaRegUser className="absolute left-3 top-2.5 text-[#D4AF37] text-xs" />
                    <input
                      type="text"
                      name="name"
                      value={patientInfo.name}
                      onChange={handlePatientInfoChange}
                      placeholder="John Doe"
                      className="w-full border border-[#023020]/10 pl-8 pr-3 py-2 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[8px] font-black tracking-widest text-[#023020]/50 uppercase mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-2.5 text-[#D4AF37] text-xs" />
                    <input
                      type="email"
                      name="email"
                      value={patientInfo.email}
                      onChange={handlePatientInfoChange}
                      placeholder="john@example.com"
                      className="w-full border border-[#023020]/10 pl-8 pr-3 py-2 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[8px] font-black tracking-widest text-[#023020]/50 uppercase mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <FaPhone className="absolute left-3 top-2.5 text-[#D4AF37] text-xs" />
                    <input
                      type="tel"
                      name="phone"
                      value={patientInfo.phone}
                      onChange={handlePhoneChange}
                      placeholder="254XXXXXXXXX"
                      className="w-full border border-[#023020]/10 pl-8 pr-3 py-2 text-sm font-mono bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isSubmitting}
                    />
                  </div>
                  <p className="text-[7px] text-gray-300 mt-1">Format: 254XXXXXXXXX</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[8px] font-black tracking-widest text-[#023020]/50 uppercase mb-1">
                      Age
                    </label>
                    <div className="relative">
                      <FaRegCalendar className="absolute left-3 top-2.5 text-[#D4AF37] text-xs" />
                      <input
                        type="number"
                        name="age"
                        value={patientInfo.age}
                        onChange={handlePatientInfoChange}
                        placeholder="30"
                        className="w-full border border-[#023020]/10 pl-8 pr-3 py-2 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[8px] font-black tracking-widest text-[#023020]/50 uppercase mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={patientInfo.gender}
                      onChange={handlePatientInfoChange}
                      className="w-full border border-[#023020]/10 p-2 text-sm bg-transparent focus:outline-none focus:border-[#D4AF37] transition-all"
                      disabled={isSubmitting}
                    >
                      <option value="">Select</option>
                      {genderOptions.map(gender => (
                        <option key={gender} value={gender}>{gender}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={submitPatientInfo}
                disabled={isSubmitting || !aiAnalysisComplete}
                className="w-full mt-6 bg-[#023020] text-[#D4AF37] py-3 px-4 font-bold text-[9px] tracking-[0.3em] uppercase hover:bg-[#05402a] transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-md flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Submitting...
                  </>
                ) : submitSuccess ? (
                  <>
                    <FaCheckCircle />
                    Submitted ✓
                  </>
                ) : (
                  <>
                    <FaClipboardCheck />
                    {!aiAnalysisComplete ? 'Wait for Analysis' : 'Submit Information'}
                  </>
                )}
              </button>

              {/* Submit Status */}
              {submitSuccess && (
                <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-sm text-center">
                  <p className="text-[10px] text-green-700">✓ Information submitted successfully!</p>
                </div>
              )}

              {submitError && (
                <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-sm text-center">
                  <p className="text-[10px] text-red-700">{submitError}</p>
                </div>
              )}

              {/* Note */}
              <div className="mt-4 p-3 bg-[#fcfaf7] border border-[#023020]/5 rounded-sm">
                <p className="text-[8px] text-gray-400 leading-relaxed">
                  <FaRegClock className="inline mr-1" />
                  Your information will only be used to send you analysis results. We respect your privacy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkinClinic;