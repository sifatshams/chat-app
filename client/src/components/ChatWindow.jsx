import { useEffect, useRef, useState } from 'react';

import { loginAndGenerateUserSig } from '../services/userServices';
import UserSearch from './UserSearch';

import {
  Avatar,
  Chat,
  ChatHeader,
  ContactInfo,
  ContactList,
  ConversationList,
  LoginStatus,
  MessageInput,
  MessageList,
  UIKitProvider,
  useChatContext,
  useLoginState,
} from '@tencentcloud/chat-uikit-react';

import { IoMdArrowRoundBack, IoMdLogOut } from 'react-icons/io';
import { IoCloseSharp, IoLogoWechat, IoPeople } from 'react-icons/io5';

// main chat window
const ChatWindow = () => {
  const [userSig, setUserSig] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const SDKAppID = Number(import.meta.env.VITE_TRTC_APP_ID);
  const userId = localStorage.getItem('trtc_userId') || '';
  const nickName = localStorage.getItem('trtc_nickName') || '';

  useEffect(() => {
    let cancelled = false;

    const fetchSig = async () => {
      try {
        if (!userId) {
          window.location.replace('/login');
          return;
        }

        if (!Number.isSafeInteger(SDKAppID) || SDKAppID <= 0) {
          throw new Error('Invalid Tencent SDK App ID.');
        }

        const response = await loginAndGenerateUserSig(userId, nickName);

        if (!response?.success || !response?.user?.userSig) {
          throw new Error(
            response?.message || 'Unable to generate Tencent UserSig.',
          );
        }

        if (!cancelled) {
          setUserSig(response.user.userSig);
        }
      } catch (error) {
        console.error('Tencent UserSig Error:', error);

        if (!cancelled) {
          setFetchError(error?.message || 'Failed to initialize Tencent Chat.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchSig();

    return () => {
      cancelled = true;
    };
  }, [userId, nickName, SDKAppID]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (fetchError || !userSig) {
    return (
      <ErrorScreen
        message={fetchError || 'UserSig is missing.'}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <UIKitProvider theme="light" language="en-US">
      <LoginHandler SDKAppID={SDKAppID} userId={userId} userSig={userSig} />
    </UIKitProvider>
  );
};

// tencent login handler
function LoginHandler({ SDKAppID, userId, userSig }) {
  const { status, error, logout } = useLoginState({
    SDKAppID,
    userID: userId,
    userSig,
    onSuccess: () => console.log('Tencent Chat Login Successful'),
    onError: (error) => console.error('Tencent Chat Login Failed:', error),
  });

  if (status === LoginStatus.LOADING || status === LoginStatus.IDLE) {
    return <LoadingScreen text="Connecting to Tencent Chat..." />;
  }

  if (status === LoginStatus.ERROR) {
    return (
      <ErrorScreen
        message={error?.message || 'Tencent Chat login failed.'}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (status !== LoginStatus.SUCCESS) {
    return <LoadingScreen text="Initializing Chat..." />;
  }

  return <ChatApplication onLogout={logout} />;
}

// main chat application
function ChatApplication({ onLogout }) {
  const [activeTab, setActiveTab] = useState('chats');
  const [mobileView, setMobileView] = useState('list');
  const [showProfile, setShowProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  // show the chat tab after a contact action.
  // ContactInfo has already set the active conversation (C2C or GROUP)
  // in the shared chat state before it calls onSendMessage / onEnterGroup.
  const showActiveChat = () => {
    setActiveTab('chats');
    setMobileView('detail');
  };

  // logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError('');

    try {
      await onLogout();

      localStorage.removeItem('trtc_userId');
      localStorage.removeItem('trtc_nickName');

      window.location.replace('/login');
    } catch (error) {
      console.error('Tencent Logout Error:', error);

      setLogoutError(error?.message || 'Unable to logout. Please try again.');

      setLoggingOut(false);
    }
  };

  // change main tab
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setMobileView('list');
  };

  return (
    <div className="relative flex h-screen min-h-0 w-full flex-col overflow-hidden bg-white md:flex-row">
      {/* desktop sidebar */}
      <nav className="z-30 hidden w-20 shrink-0 flex-col items-center justify-between bg-gray-900 py-6 text-white md:flex">
        <div className="flex w-full flex-col items-center gap-6">
          <button
            type="button"
            onClick={() => setShowProfile(true)}
            className="rounded-full transition-all ring-indigo-200 hover:ring-2"
            aria-label="Open profile"
          >
            <Avatar size={40} />
          </button>

          <div className="h-px w-10 bg-gray-700" />

          <TabButton
            active={activeTab === 'chats'}
            onClick={() => handleTabChange('chats')}
            icon={<IoLogoWechat />}
            label="Chats"
          />

          <TabButton
            active={activeTab === 'contacts'}
            onClick={() => handleTabChange('contacts')}
            icon={<IoPeople />}
            label="Contacts"
          />
        </div>

        <TabButton
          onClick={handleLogout}
          icon={<IoMdLogOut />}
          label={loggingOut ? 'Logging out' : 'Logout'}
        />
      </nav>

      {/* main content */}
      <main className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden bg-white">
        {activeTab === 'chats' && (
          <ChatView mobileView={mobileView} setMobileView={setMobileView} />
        )}

        {activeTab === 'contacts' && (
          <ContactView
            mobileView={mobileView}
            setMobileView={setMobileView}
            onSendMessage={showActiveChat}
            onEnterGroup={showActiveChat}
          />
        )}
      </main>

      {/* mobile navigation */}
      {mobileView === 'list' && (
        <nav className="z-30 flex h-16 shrink-0 items-center justify-between bg-gray-900 text-white md:hidden">
          <button
            type="button"
            onClick={() => setShowProfile(true)}
            className="ml-2 scale-75"
            aria-label="Open profile"
          >
            <Avatar size={40} />
          </button>

          <TabButton
            active={activeTab === 'chats'}
            onClick={() => handleTabChange('chats')}
            icon={<IoLogoWechat />}
            label="Chats"
          />

          <TabButton
            active={activeTab === 'contacts'}
            onClick={() => handleTabChange('contacts')}
            icon={<IoPeople />}
            label="Contacts"
          />

          <TabButton
            onClick={handleLogout}
            icon={<IoMdLogOut />}
            label={loggingOut ? 'Logging out' : 'Logout'}
          />
        </nav>
      )}

      {/* profile drawer */}
      {showProfile && (
        <div className="absolute inset-0 z-[100] flex">
          <button
            type="button"
            aria-label="Close profile"
            className="absolute inset-0 cursor-default bg-black/40"
            onClick={() => setShowProfile(false)}
          />

          <div className="relative flex h-full w-72 flex-col bg-white shadow-2xl md:w-80">
            <div className="flex items-center justify-between border-b bg-gray-50 p-4">
              <span className="font-bold text-gray-800">My Profile</span>

              <button
                type="button"
                onClick={() => setShowProfile(false)}
                className="p-2 text-gray-500 transition hover:text-gray-700"
                aria-label="Close"
              >
                <IoCloseSharp size={20} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <ProfilePanel />
            </div>
          </div>
        </div>
      )}

      {/* error messages */}
      {logoutError && (
        <div
          role="alert"
          className="absolute bottom-5 right-5 z-[120] max-w-[calc(100%-2rem)] rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="break-words">{logoutError}</p>

            <button
              type="button"
              onClick={() => setLogoutError('')}
              aria-label="Dismiss error"
            >
              <IoCloseSharp size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// chat view
function ChatView({ mobileView, setMobileView }) {
  const { activeConversationID } = useChatContext();
  const previousConversationID = useRef(activeConversationID);
  const [query, setQuery] = useState('');

  // free local search over the loaded chats (no Tencent Cloud Search needed)
  const filterConversations = (list) => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) return list;

    return list.filter((conversation) =>
      `${conversation.title || ''} ${conversation.conversationID}`
        .toLowerCase()
        .includes(keyword),
    );
  };

  // on mobile, open the chat when the selection changes (search, new chat).
  // It must not react on mount, or "Back" and the Chats tab would bounce.
  useEffect(() => {
    if (activeConversationID === previousConversationID.current) return;

    previousConversationID.current = activeConversationID;

    if (activeConversationID && window.innerWidth < 768) {
      setMobileView('detail');
    }
  }, [activeConversationID, setMobileView]);

  return (
    <>
      {/* conversation list */}
      <div
        className={`${
          mobileView === 'list' ? 'flex' : 'hidden'
        } md:flex h-full min-h-0 w-full min-w-0 shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-white md:w-80 lg:w-96`}
      >
        <div className="flex h-16 shrink-0 items-center border-b bg-gray-50 px-4 text-xl font-bold text-gray-800">
          Messages
        </div>

        <div className="shrink-0 border-b border-gray-100 p-3">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats by name"
            aria-label="Search chats by name"
            className="w-full min-w-0 rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-base text-gray-800 outline-none focus:border-indigo-500 focus:bg-white md:text-sm"
          />
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {/* the list sets the active conversation itself */}
          <ConversationList
            enableSearch={false}
            filter={filterConversations}
            onSelectConversation={() => setMobileView('detail')}
          />
        </div>
      </div>

      {/* active chat */}
      <div
        className={`${
          mobileView === 'detail' ? 'absolute inset-0 z-20 flex' : 'hidden'
        } h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white md:static md:z-auto md:flex`}
      >
        <div className="flex h-14 shrink-0 items-center border-b bg-white px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className="flex items-center gap-2 font-bold text-indigo-600"
          >
            <IoMdArrowRoundBack size={18} />
            Back
          </button>
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <Chat>
            <ChatHeader />

            <MessageList />
            <MessageInput hideSendButton={false} />
          </Chat>
        </div>
      </div>
    </>
  );
}

// contact view
function ContactView({
  mobileView,
  setMobileView,
  onSendMessage,
  onEnterGroup,
}) {
  return (
    <>
      {/* contact list */}
      <div
        className={`${
          mobileView === 'list' ? 'flex' : 'hidden'
        } md:flex h-full min-h-0 w-full min-w-0 shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-white md:w-80`}
      >
        <div className="flex h-16 shrink-0 items-center border-b bg-gray-50 px-4 text-xl font-bold text-gray-800">
          Contacts
        </div>

        <div className="relative z-20 shrink-0 border-b border-gray-100 bg-white p-3">
          <UserSearch />
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {/* ContactList and ContactInfo share the selected item internally */}
          <ContactList onContactItemClick={() => setMobileView('detail')} />
        </div>
      </div>

      {/* selected contact details */}
      <div
        className={`${
          mobileView === 'detail' ? 'absolute inset-0 z-20 flex' : 'hidden'
        } h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white md:static md:z-auto md:flex`}
      >
        <div className="flex h-14 shrink-0 items-center border-b px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className="flex items-center gap-2 font-bold text-indigo-600"
          >
            <IoMdArrowRoundBack size={18} />
            Back
          </button>
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <ContactInfo
            onClose={() => setMobileView('list')}
            onSendMessage={onSendMessage}
            onEnterGroup={onEnterGroup}
            PlaceholderEmpty={
              <div className="flex h-full min-h-64 flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                  <IoPeople size={30} />
                </div>

                <h3 className="font-semibold text-gray-800">
                  Select a contact
                </h3>

                <p className="mt-2 max-w-sm text-sm text-gray-400">
                  Select a friend, group or request to view its details.
                </p>
              </div>
            }
          />
        </div>
      </div>
    </>
  );
}

// profile panel
function ProfilePanel() {
  const { loginUserInfo } = useLoginState();

  const userName =
    loginUserInfo?.userName ||
    localStorage.getItem('trtc_nickName') ||
    loginUserInfo?.userId ||
    'User';

  const userId = loginUserInfo?.userId || '';

  return (
    <div className="flex flex-col items-center p-6">
      <Avatar src={loginUserInfo?.avatarUrl} size={88} />

      <h2 className="mt-4 max-w-full break-words text-center text-xl font-bold text-gray-800">
        {userName}
      </h2>

      <p className="mt-2 break-all text-center text-sm text-gray-500">
        User ID: {userId}
      </p>

      <div className="mt-8 w-full rounded-lg border border-gray-200 p-4">
        <p className="text-xs font-semibold uppercase text-gray-400">
          Account Information
        </p>

        <div className="mt-3 min-w-0">
          <p className="text-sm text-gray-500">Username</p>
          <p className="break-all font-medium text-gray-800">{userName}</p>
        </div>

        <div className="mt-4 min-w-0">
          <p className="text-sm text-gray-500">User ID</p>
          <p className="break-all font-medium text-gray-800">{userId}</p>
        </div>
      </div>
    </div>
  );
}

// reusable tab button
function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full flex-col items-center justify-center p-2 transition-all ${
        active ? 'text-indigo-400' : 'text-gray-400 hover:text-white'
      }`}
    >
      <span className="flex items-center justify-center text-xl">{icon}</span>

      <span className="mt-1 text-[10px] font-bold uppercase">{label}</span>
    </button>
  );
}

// loading screen
function LoadingScreen({ text = 'LOADING...' }) {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-white text-indigo-600">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

      <p className="text-sm font-semibold tracking-widest">{text}</p>
    </div>
  );
}

// error screen
function ErrorScreen({ message, onRetry }) {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-white px-6 text-center">
      <div className="mb-4 text-5xl text-red-500">!</div>

      <h2 className="text-xl font-bold text-gray-800">
        Chat Connection Failed
      </h2>

      <p className="mt-3 max-w-md break-words text-sm text-red-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-700"
      >
        Try Again
      </button>
    </div>
  );
}

export default ChatWindow;
