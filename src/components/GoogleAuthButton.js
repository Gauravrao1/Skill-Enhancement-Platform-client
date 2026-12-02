import React, { useState } from 'react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';

const GoogleAuthInner = ({ onSuccess, onError, text }) => {
  const [scriptFailed, setScriptFailed] = useState(false);

  if (scriptFailed) {
    return (
      <div className="google-login-unavailable">
        <button type="button" className="btn btn-secondary btn-block" disabled>
          Continue with Google
        </button>
        <span>Unable to load Google Sign-In. Check your network or disable script blockers.</span>
      </div>
    );
  }

  return (
    <div className="google-login">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={() => onError('Google sign-in failed. Please try again.')}
        onScriptLoadError={() => setScriptFailed(true)}
        text={text}
        theme="outline"
        shape="rectangular"
        size="large"
      />
    </div>
  );
};

const GoogleAuthButton = ({
  onAuthenticated,
  onError,
  onLoadingChange,
  category,
  text = 'continue_with'
}) => {
  const { googleClientId, googleLogin } = useAuth();

  const handleGoogleSuccess = async ({ credential }) => {
    if (!credential) {
      onError('Google sign-in did not return an identity token. Please try again.');
      return;
    }

    onError('');
    onLoadingChange(true);
    const result = await googleLogin(
      category ? { credential, category } : { credential }
    );
    onLoadingChange(false);

    if (result.success) {
      onAuthenticated();
    } else {
      onError(result.message || 'Google login failed. Please try again.');
    }
  };

  if (!googleClientId) {
    return (
      <div className="google-login-unavailable">
        <button type="button" className="btn btn-secondary btn-block" disabled>
          Continue with Google
        </button>
        <span>
          Google Sign-In is not configured yet. Add REACT_APP_GOOGLE_CLIENT_ID (frontend) or GOOGLE_CLIENT_ID (backend).
        </span>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <GoogleAuthInner
        onSuccess={handleGoogleSuccess}
        onError={onError}
        text={text}
      />
    </GoogleOAuthProvider>
  );
};

export default GoogleAuthButton;
