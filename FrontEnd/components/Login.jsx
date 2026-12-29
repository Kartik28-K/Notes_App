import { GoogleLogin } from '@react-oauth/google';

function Login({ onLoginSuccess }) {
  const handleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });

      if (!res.ok) throw new Error('Login failed');

      const data = await res.json();
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      console.error('Google login error:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 shadow-sm text-center">
        <div className="w-24 aspect-[4/3] mx-auto mb-4 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <img
            src="components/mambo.jpeg"
            alt="Mambo Notes"
            className="w-full h-full object-cover"
          />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Mambo Notes
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Sign in with Google to access your voice & text notes.
        </p>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => console.log('Google Login Failed')}
          />
        </div>
      </div>
    </div>
  );
}

export default Login;