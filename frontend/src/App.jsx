import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BusinessForm from './components/BusinessForm';
import PlatformSelector from './components/PlatformSelector';
import FileUpload from './components/FileUpload';
import AnalysisDashboard from './components/AnalysisDashboard';
import { submitBusinessInfo, uploadFile, runAnalysis } from './services/api';
import { FaArrowLeft, FaCheck, FaTimes, FaExclamationTriangle } from 'react-icons/fa';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Data State
  const [businessData, setBusinessData] = useState(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [analysisResult, setAnalysisResult] = useState(null);

  // Error/Notification State
  const [notification, setNotification] = useState(null); // { type: 'error' | 'success', message: string }

  // Helper to show notifications
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000); // Auto-dismiss after 5s
  };

  // Transform frontend form data to backend schema
  const transformBusinessData = (formData, platforms) => {
    return {
      name: formData.businessName,
      industry: formData.industry,
      platforms: platforms,
      budget: Number(formData.monthlyBudget),
      goals: formData.campaignGoals.split(',').map(g => g.trim()).filter(g => g.length > 0),
      // Additional fields stored locally but not sent to backend validation
      _extra: {
        website: formData.website,
        targetAudience: formData.targetAudience
      }
    };
  };

  // Handlers
  const handleBusinessSubmit = async (data) => {
    setBusinessData(data);
    setCurrentStep(2);
    // Don't submit yet - we need platform selection first
  };

  const handlePlatformNext = async () => {
    if (selectedPlatforms.length === 0) {
      showNotification('error', 'Please select at least one platform');
      return;
    }

    setLoading(true);
    try {
      // Transform and submit business data with platforms
      const transformedData = transformBusinessData(businessData, selectedPlatforms);
      await submitBusinessInfo(transformedData);
      showNotification('success', 'Business information saved successfully');
      setCurrentStep(3);
    } catch (error) {
      console.error("Failed to save business info", error);
      showNotification('error', error.message || 'Failed to save business information');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisStart = async (files) => {
    setLoading(true);
    setNotification(null);
    try {
      // 1. Upload files and collect parsed data
      const allParsedCampaigns = [];

      for (const file of files) {
        const platform = selectedPlatforms[0] || 'facebook';
        const uploadResponse = await uploadFile(file, platform);

        if (uploadResponse.campaigns) {
          allParsedCampaigns.push(...uploadResponse.campaigns);
        }
      }

      if (allParsedCampaigns.length === 0) {
        throw new Error('No campaign data could be extracted from the uploaded files.');
      }

      showNotification('success', 'Files uploaded successfully. Running analysis...');

      // 2. Run Analysis - Pass STATELESS data
      // Re-transform business data to ensure we have the payload format expected by backend
      const businessPayload = transformBusinessData(businessData, selectedPlatforms);

      const result = await runAnalysis({
        businessInfo: businessPayload,
        adData: allParsedCampaigns
      });

      setAnalysisResult(result.analysis);
      setCurrentStep(4);
    } catch (error) {
      console.error("Analysis failed", error);
      showNotification('error', error.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1 && currentStep < 4) {
      setCurrentStep(prev => prev - 1);
    } else if (currentStep === 4) {
      // Reset to start? Or just go back to form?
      if (window.confirm("Start over?")) {
        setCurrentStep(1);
        setBusinessData(null);
        setSelectedPlatforms([]);
        setAnalysisResult(null);
      }
    }
  };

  // Steps Configuration
  const steps = [
    { number: 1, title: "Business Profile" },
    { number: 2, title: "Platforms" },
    { number: 3, title: "Data Upload" },
    { number: 4, title: "Analysis" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black text-white font-sans selection:bg-purple-500/30 overflow-y-auto">

      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[100] px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md border flex items-center gap-3 max-w-md
              ${notification.type === 'error'
                ? 'bg-red-500/20 border-red-500/30 text-red-200'
                : 'bg-green-500/20 border-green-500/30 text-green-200'}`}
          >
            {notification.type === 'error'
              ? <FaExclamationTriangle className="text-red-400 text-lg flex-shrink-0" />
              : <FaCheck className="text-green-400 text-lg flex-shrink-0" />}
            <span className="text-sm">{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="ml-2 p-1 hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
            >
              <FaTimes className="text-xs" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Central Container */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-3xl mx-auto flex flex-col gap-8">

          {/* Header Section */}
          <header className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
              Digital Marketing Analysis
            </h1>
            <p className="text-lg md:text-xl text-gray-400 italic font-light max-w-2xl mx-auto leading-relaxed">
              "Business without marketing is like winking at someone in a dark room; you know what you’re doing, but nobody else does!"
            </p>
          </header>

          {/* Dynamic Content Area */}
          <main className="w-full">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full"
                >
                  <BusinessForm initialData={businessData} onNext={handleBusinessSubmit} />
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full"
                >
                  <div className="glass-panel p-8">
                    <PlatformSelector selected={selectedPlatforms} onChange={setSelectedPlatforms} />

                    <div className="mt-8 flex justify-end gap-4">
                      <button
                        onClick={handleBack}
                        disabled={loading}
                        className="px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition text-gray-300 disabled:opacity-50"
                      >
                        Back
                      </button>
                      <button
                        onClick={handlePlatformNext}
                        disabled={selectedPlatforms.length === 0 || loading}
                        className={`btn-action ${(selectedPlatforms.length === 0 || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {loading ? 'Saving...' : 'Next Step'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full"
                >
                  <div className="relative">
                    <button
                      onClick={handleBack}
                      className="mb-4 flex items-center gap-2 text-gray-400 hover:text-white transition group"
                    >
                      <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                      Back
                    </button>
                    <FileUpload onNext={handleAnalysisStart} isProcessing={loading} />
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full"
                >
                  <AnalysisDashboard analysisData={analysisResult} isLoading={loading} />

                  {!loading && (
                    <div className="mt-12 text-center">
                      <button
                        onClick={handleBack}
                        className="text-gray-500 hover:text-white transition underline"
                      >
                        Start New Analysis
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>

        </div>
      </div>

      {/* Decorative Gradient Orbs */}
      <div className="fixed top-20 left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px] pointer-events-none mix-blend-screen animate-pulse z-0" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-[128px] pointer-events-none mix-blend-screen z-0" />

    </div>
  );
}

export default App;
