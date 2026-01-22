/**
 * API Service for communicating with the backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Helper to handle API responses and errors
 * @param {Response} response 
 * @returns {Promise<any>}
 */
const handleResponse = async (response) => {
    if (!response.ok) {
        let errorMessage = 'An error occurred';
        try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
            // Could not parse error JSON, use status text
            errorMessage = response.statusText;
        }
        throw new Error(errorMessage);
    }

    return response.json();
};

/**
 * Upload an ad report file (Excel)
 * @param {File} file 
 * @param {string} platform - 'facebook', 'linkedin', etc.
 * @returns {Promise<any>}
 */
export const uploadFile = async (file, platform = 'facebook') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('platform', platform);

    try {
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: formData,
        });
        return handleResponse(response);
    } catch (error) {
        console.error('Upload error:', error);
        throw error;
    }
};

/**
 * Submit business information
 * @param {Object} data 
 * @returns {Promise<any>}
 */
export const submitBusinessInfo = async (data) => {
    try {
        const response = await fetch(`${API_BASE_URL}/business`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    } catch (error) {
        console.error('Business info submission error:', error);
        throw error;
    }
};

/**
 * Run AI analysis
 * @param {Object} data - { businessInfo, adData }
 * @returns {Promise<any>}
 */
export const runAnalysis = async (data) => {
    try {
        const response = await fetch(`${API_BASE_URL}/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    } catch (error) {
        console.error('Analysis error:', error);
        throw error;
    }
};

