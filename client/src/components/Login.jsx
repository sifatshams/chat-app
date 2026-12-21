import {
  ArrowRight,
  AtSign,
  MessageCircle,
  Sparkles,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAndGenerateUserSig } from '../services/userServices';

const Login = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [nickName, setNickName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('trtc_userId');

    if (loggedInUserId) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!userId.trim()) {
      setError('Please enter userId');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await loginAndGenerateUserSig(userId, nickName);

      if (response.success) {
        localStorage.setItem('trtc_userId', userId);
        navigate('/');
      }
    } catch (error) {
      setError(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-700 to-purple-800 flex items-center justify-center px-4 py-12">
      {/* background decorations */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-purple-400/30 blur-[100px]" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-300/30 blur-[100px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full border border-white/10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[650px] w-[650px] rounded-full border border-white/5" />

      <div className="relative z-10 w-full max-w-md">
        {/* brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative flex items-center justify-center h-16 w-16 rounded-2xl bg-white/15 border border-white/20 shadow-xl backdrop-blur-xl mb-5">
            <MessageCircle size={32} className="text-white" strokeWidth={1.8} />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-emerald-400 border-[3px] border-indigo-700" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Welcome Chat
          </h1>

          <p className="mt-2 text-sm text-indigo-100/80">
            Connect with people. Start conversations.
          </p>
        </div>

        {/* login card */}
        <div className="rounded-3xl border border-white/30 bg-white p-7 sm:p-9 shadow-2xl shadow-indigo-950/30">
          <div className="mb-7">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={17} className="text-indigo-600" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                Get Started
              </span>
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Join the conversation
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Enter your details below to access your chat experience.
            </p>
          </div>

          {/* error message */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-600"
            >
              <span className="mt-0.5 font-bold">!</span>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* user id */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                User ID
                <span className="ml-1 text-red-500">*</span>
              </label>

              <div className="group relative">
                <AtSign
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-indigo-600"
                />

                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. sifat_123"
                  autoComplete="username"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  required
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Your unique identity in the chat application.
              </p>
            </div>

            {/* nickname */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Display Name
                <span className="ml-2 text-xs font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <div className="group relative">
                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-indigo-600"
                />

                <input
                  type="text"
                  value={nickName}
                  onChange={(e) => setNickName(e.target.value)}
                  placeholder="e.g. Sifat Shams"
                  autoComplete="nickname"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                This is how other people will see your name.
              </p>
            </div>

            {/* submit */}
            <button
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Processing...
                </>
              ) : (
                <>
                  Start Chatting
                  <ArrowRight
                    size={19}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default Login;
