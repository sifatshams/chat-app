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

    const cleanUserId = userId.trim();
    const cleanNickName = nickName.trim();

    if (!cleanUserId) {
      setError('Please enter your User ID.');
      return;
    }

    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const response = await loginAndGenerateUserSig(
        cleanUserId,
        cleanNickName,
      );

      if (!response?.success || !response?.user?.userSig) {
        throw new Error(response?.message || 'Login failed.');
      }

      // save the current user session
      localStorage.setItem('trtc_userId', cleanUserId);
      localStorage.setItem('trtc_nickName', cleanNickName);

      navigate('/', { replace: true });
    } catch (error) {
      console.error('Login error:', error);

      setError(error.message || 'Unable to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-700 to-purple-800">
      {/* background decorations (outside the scroll area) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-purple-400/30 blur-[100px]" />

        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-300/30 blur-[100px]" />

        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />

        <div className="absolute left-1/2 top-1/2 h-[650px] w-[650px] max-w-[110vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />
      </div>

      {/* scroll area: my-auto centers the content without cutting it off */}
      <main className="relative z-10 flex h-full w-full flex-col items-center overflow-y-auto px-4 py-6 sm:px-6 sm:py-10">
        <div className="my-auto flex w-full max-w-[480px] shrink-0 flex-col lg:max-w-5xl lg:flex-row lg:items-center lg:gap-16 xl:max-w-6xl xl:gap-24">
          {/* brand */}
          <div className="mb-6 flex min-w-0 flex-col items-center text-center sm:mb-8 lg:mb-0 lg:flex-1 lg:items-start lg:text-left">
            <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-xl backdrop-blur-xl sm:mb-5 sm:h-16 sm:w-16 lg:h-20 lg:w-20">
              <MessageCircle
                className="h-7 w-7 text-white sm:h-8 sm:w-8 lg:h-10 lg:w-10"
                strokeWidth={1.8}
              />

              <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-[3px] border-indigo-700 bg-emerald-400" />
            </div>

            {/* "!" beats the h1 reset shipped by the Tencent UIKit */}
            <h1 className="m-0! text-3xl! font-extrabold tracking-tight text-white lg:text-5xl! xl:text-6xl!">
              Welcome Chat
            </h1>

            <p className="mt-2 text-sm text-indigo-100/80 sm:text-base lg:mt-4 lg:text-xl">
              Connect with people. Start conversations.
            </p>

            <p className="mt-10 hidden text-sm text-indigo-100/60 lg:block">
              Connect with people and enjoy your conversations.
            </p>
          </div>

          <div className="w-full lg:max-w-[480px] lg:flex-1">
            {/* login card */}
            <div className="w-full rounded-3xl border border-white/30 bg-white p-5 shadow-2xl shadow-indigo-950/30 min-[360px]:p-6 sm:p-9">
              <div className="mb-7">
                <div className="mb-2 flex items-center gap-2">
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
                  <p className="min-w-0 break-words">{error}</p>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                {/* user id */}
                <div className="min-w-0">
                  <label
                    htmlFor="login-user-id"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    User ID
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <div className="group relative">
                    <AtSign
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-indigo-600"
                    />

                    <input
                      id="login-user-id"
                      type="text"
                      value={userId}
                      onChange={(e) => {
                        setUserId(e.target.value);
                        setError('');
                      }}
                      placeholder="e.g. sifat_123"
                      autoComplete="username"
                      maxLength={32}
                      className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                      required
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Your unique identity in the chat application.
                  </p>
                </div>

                {/* nickname */}
                <div className="min-w-0">
                  <label
                    htmlFor="login-nickname"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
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
                      id="login-nickname"
                      type="text"
                      value={nickName}
                      onChange={(e) => {
                        setNickName(e.target.value);
                        setError('');
                      }}
                      placeholder="e.g. Sifat Shams"
                      autoComplete="nickname"
                      maxLength={100}
                      className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    This is how other people will see your name.
                  </p>
                </div>

                {/* submit */}
                <button
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-indigo-600 to-purple-600 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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

            <p className="mt-6 text-center text-xs text-indigo-100/60 lg:hidden">
              Connect with people and enjoy your conversations.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
