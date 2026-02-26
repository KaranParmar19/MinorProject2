// Configuration
const API_URL = 'http://localhost:8000';
const GOOGLE_CLIENT_ID = '75573081491-t3pueqjhcgdin73e8di462c8h2rkmmhf.apps.googleusercontent.com'; // Replace with your Google Client ID

// Validate Google Client ID Format
function validateGoogleClientID() {
  if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === '75573081491-t3pueqjhcgdin73e8di462c8h2rkmmhf.apps.googleusercontent.com') {
    console.error('❌ [CONFIG] GOOGLE_CLIENT_ID not set!');
    console.error('❌ [CONFIG] Update frontend/js/config.js with your actual Client ID');
    console.error('❌ [CONFIG] Get it from: https://console.cloud.google.com/');
    return false;
  }
  
  if (!GOOGLE_CLIENT_ID.includes('.apps.googleusercontent.com')) {
    console.error('❌ [CONFIG] Invalid GOOGLE_CLIENT_ID format!');
    console.error('❌ [CONFIG] Should end with: .apps.googleusercontent.com');
    console.error('❌ [CONFIG] Current value:', GOOGLE_CLIENT_ID);
    return false;
  }
  
  console.log('✅ [CONFIG] GOOGLE_CLIENT_ID format valid');
  console.log('📋 [CONFIG] Google Client ID:', GOOGLE_CLIENT_ID);
  return true;
}

// Validate API URL
function validateAPIURL() {
  if (!API_URL) {
    console.error('❌ [CONFIG] API_URL not set!');
    return false;
  }
  console.log('✅ [CONFIG] API URL:', API_URL);
  return true;
}

// Run validations on page load
window.addEventListener('load', () => {
  console.log('=== CONFIGURATION VALIDATION ===');
  validateAPIURL();
  validateGoogleClientID();
  console.log('=== END VALIDATION ===');
});

// Format date
function formatDate(date) {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return d.toLocaleDateString();
}
