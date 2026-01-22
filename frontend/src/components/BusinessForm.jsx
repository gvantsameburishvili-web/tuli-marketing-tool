import React, { useState, useEffect } from 'react';

const BusinessForm = ({ initialData, onNext }) => {
    const [formData, setFormData] = useState({
        businessName: '',
        industry: '',
        website: '',
        targetAudience: '',
        monthlyBudget: '',
        campaignGoals: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({ ...prev, ...initialData }));
        }
    }, [initialData]);

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        // Clear error when user changes the field
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            });
        }
    };

    const validate = () => {
        let tempErrors = {};
        if (!formData.businessName.trim()) tempErrors.businessName = "Business Name is required";
        if (!formData.industry.trim()) tempErrors.industry = "Industry is required";

        if (formData.website) {
            const urlPattern = new RegExp('^(https?:\\/\\/)?' + // protocol
                '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
                '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
                '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
                '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
                '(\\#[-a-z\\d_]*)?$', 'i'); // fragment locator
            if (!urlPattern.test(formData.website)) {
                tempErrors.website = "Please enter a valid URL";
            }
        } else {
            tempErrors.website = "Website URL is required";
        }

        if (!formData.targetAudience.trim()) tempErrors.targetAudience = "Target Audience description is required";

        if (!formData.monthlyBudget) {
            tempErrors.monthlyBudget = "Monthly Budget is required";
        } else if (Number(formData.monthlyBudget) <= 0) {
            tempErrors.monthlyBudget = "Budget must be greater than 0";
        }

        if (!formData.campaignGoals.trim()) tempErrors.campaignGoals = "Campaign Goals are required";

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        if (validate()) {
            // Pass data to parent instead of simulating API
            onNext(formData);
        }
        setIsSubmitting(false); // Only stop submitting if validation fails, otherwise parent handles transition
    };

    return (
        <div className="bg-[#1a1a1a] p-[40px] rounded-[12px] w-full max-w-[600px] mx-auto animate-fade-in relative overflow-hidden shadow-2xl border border-white/5">
            <h2 className="text-3xl font-bold mb-8 text-center text-gradient-purple">Business Profile</h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">

                {/* Business Name */}
                <div className="space-y-2 w-full">
                    <label htmlFor="businessName" className="form-label text-center block">
                        Business Name
                    </label>
                    <input
                        type="text"
                        id="businessName"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        className={`w-full bg-[#2d2d2d] border ${errors.businessName ? 'border-red-500/50' : 'border-[#444]'} rounded-lg p-[14px] text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all text-center`}
                        placeholder="e.g. Acme Corp"
                    />
                    {errors.businessName && <p className="text-red-400 text-xs mt-1 text-center">{errors.businessName}</p>}
                </div>

                {/* Industry */}
                <div className="space-y-2 w-full">
                    <label htmlFor="industry" className="form-label text-center block">
                        Industry
                    </label>
                    <input
                        type="text"
                        id="industry"
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className={`w-full bg-[#2d2d2d] border ${errors.industry ? 'border-red-500/50' : 'border-[#444]'} rounded-lg p-[14px] text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all text-center`}
                        placeholder="e.g. E-commerce"
                    />
                    {errors.industry && <p className="text-red-400 text-xs mt-1 text-center">{errors.industry}</p>}
                </div>

                {/* Website */}
                <div className="space-y-2 w-full">
                    <label htmlFor="website" className="form-label text-center block">
                        Website URL
                    </label>
                    <input
                        type="url"
                        id="website"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        className={`w-full bg-[#2d2d2d] border ${errors.website ? 'border-red-500/50' : 'border-[#444]'} rounded-lg p-[14px] text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all text-center`}
                        placeholder="https://example.com"
                    />
                    {errors.website && <p className="text-red-400 text-xs mt-1 text-center">{errors.website}</p>}
                </div>

                {/* Monthly Budget */}
                <div className="space-y-2 w-full">
                    <label htmlFor="monthlyBudget" className="form-label text-center block">
                        Monthly Ad Budget ($)
                    </label>
                    <input
                        type="number"
                        id="monthlyBudget"
                        name="monthlyBudget"
                        value={formData.monthlyBudget}
                        onChange={handleChange}
                        className={`w-full bg-[#2d2d2d] border ${errors.monthlyBudget ? 'border-red-500/50' : 'border-[#444]'} rounded-lg p-[14px] text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all text-center`}
                        placeholder="5000"
                    />
                    {errors.monthlyBudget && <p className="text-red-400 text-xs mt-1 text-center">{errors.monthlyBudget}</p>}
                </div>

                {/* Target Audience */}
                <div className="space-y-2 w-full">
                    <label htmlFor="targetAudience" className="form-label text-center block">
                        Target Audience
                    </label>
                    <textarea
                        id="targetAudience"
                        name="targetAudience"
                        value={formData.targetAudience}
                        onChange={handleChange}
                        rows="3"
                        className={`w-full bg-[#2d2d2d] border ${errors.targetAudience ? 'border-red-500/50' : 'border-[#444]'} rounded-lg p-[14px] text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all resize-none text-center`}
                        placeholder="Describe your ideal customer..."
                    />
                    {errors.targetAudience && <p className="text-red-400 text-xs mt-1 text-center">{errors.targetAudience}</p>}
                </div>

                {/* Campaign Goals */}
                <div className="space-y-2 w-full">
                    <label htmlFor="campaignGoals" className="form-label text-center block">
                        Campaign Goals
                    </label>
                    <textarea
                        id="campaignGoals"
                        name="campaignGoals"
                        value={formData.campaignGoals}
                        onChange={handleChange}
                        rows="3"
                        className={`w-full bg-[#2d2d2d] border ${errors.campaignGoals ? 'border-red-500/50' : 'border-[#444]'} rounded-lg p-[14px] text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all resize-none text-center`}
                        placeholder="e.g. Increase brand awareness, drive sales..."
                    />
                    {errors.campaignGoals && <p className="text-red-400 text-xs mt-1 text-center">{errors.campaignGoals}</p>}
                </div>

                <div className="mt-6">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full btn-action py-4 text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        Next Step
                    </button>
                </div>

            </form>
        </div>
    );
};

export default BusinessForm;
