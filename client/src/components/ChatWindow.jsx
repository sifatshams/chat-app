import { useEffect, useState } from 'react';
import { loginAndGenerateUserSig } from '../services/userServices';

import {
  UIKitProvider,
  useLoginState,
  LoginStatus,
  ConversationList,
  Chat,
  ChatHeader,
  MessageInput,
  MessageList,
  ContactList,
  ContactInfo,
  Avatar,
  useConversationListState,
} from '@tencentcloud/chat-uikit-react';
import {IoLogoWechat, IoPeople} from 'react-icons/io5'
import {IoMdArrowRoundBack, IoMdLogOut} from 'react-icons/io'

const ChatWindow = () => {
  const [activeTab, setActiveTab] = useState('chats');
  const [userSig, setUserSig] = useState('');
  const [loading, setLoading] = useState(true);
  const [mobileView, setMobileView] = useState('list');
  const [showProfile, setShowProfile] = useState(false);

  const SDKAppID = import.meta.env.VITE_TRTC_APP_ID;
  const userId = localStorage.getItem('trtc_userId') || '';

  useEffect(() => {
  const fetchSig = async () => {
    try {
      const res = await loginAndGenerateUserSig(userId);

      if (res.success) {
        setUserSig(res.user.userSig);
      }
    } catch (error) {
      console.error('Sig error:', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (userId) {
    fetchSig();
  } else {
    setLoading(false);
  }
}, [userId]);

  const handleLogout = () => {
    localStorage.removeItem('trtc_userId');
    window.location.href = '/login';
  };

  if (loading) {
  return <LoadingScreen/>
}
  return (
    <UIKitProvider theme='light' language='en-US'>
      <div className="flex flex-col md:flex-row h-screen w-full overflow-hidden bg-white relative">
      <nav className="w-20 bg-gray-900 hidden md:flex flex-col items-center py-6 text-white flex-shrink-0 justify-between z-30">
        <div className='w-full flex flex-col items-center gap-6'>
          <div className='hover:ring-2 ring-indigo-200 rounded-full transition-all cursor-pointer' onClick={() => setShowProfile(true)}>
            <Avatar size={40}/>
          </div>

          <div className='w-10 h-[1px] bg-gray-700'></div>

          <TabButton
           active={activeTab === 'chats'}
           onClick={() => {
            setActiveTab('chats')
            setMobileView('list')
           }}
            icon={<IoLogoWechat/>}
            label='Chats'
          />

          <TabButton
           active={activeTab === 'contacts'}
           onClick={() => {
            setActiveTab('contacts')
            setMobileView('list')
           }}
            icon={<IoPeople/>}
            label='Contacts'
          />
        </div>

        <TabButton
           onClick={handleLogout}
            icon={<IoMdLogOut/>}
            label='Logout'
          />
      </nav>

      <main className='flex-1 flex overflow-hidden bg-white relative h-full'>
        {activeTab === 'chats' && (
          <ChatView mobileView={mobileView} setMobileView={setMobileView}/>
        )}

        {activeTab === 'contact' && (
          <>
          <div className={`${mobileView === 'list' ? 'flex' : 'hidden'} md:flex w-full md:w-80 border-r flex-col`}>
            <div className='h-16 flex items-center px-4 border-b bg-gray-50 flex-shrink-0 font-bold text-xl text-gray-800'>
              Contacts
            </div>
            <ContactList onContactItemClick={() => setMobileView('detail')}/>
          </div>

          <div className={`${mobileView === 'detail' ? 'flex' : 'hidden'}`}>
            <ContactInfo
             onSendMessage={() => {
              setActiveTab('chats')
              setMobileView('detail')
             }}
            />
          </div>
          </>
        )}
        
      </main>

      {mobileView === 'list' && (
        <nav></nav>
      )}
    </div>
    </UIKitProvider>
    
  );
};

function ChatView({mobileView, setMobileView}) {
  const {activeConversation} = useConversationListState();

  useEffect(() => {
    if(activeConversation && window.innerWidth < 768) {
      setMobileView('detail')
    }
  }, [activeConversation, setMobileView])

  return (
    <>
      <div className={`${mobileView === 'list' ? 'flex' : 'hidden'} md:flex w-full md:w-80 lg:w-96 flex-col border-r bg-white`}
       style={{height: '100%'}}
      >
        <div className='h-16 flex items-center px-4 border-b bg-gray-50 flex-shrink-0 font-bold text-xl'>
          Messages
        </div>

        <div className='flex-1 overflow-y-auto min-h-0'>
          <ConversationList onSelectConversation={() => setMobileView('detail')}/>
        </div>
      </div>

      <div className={`${mobileView === 'detail' ? 'flex' : 'hidden'} md:flex flex-1 flex-col bg-white`}
       style={{height: '100%', position: mobileView === 'detail' ? 'absolute' : 'relative', inset: mobileView === 'detail' ? 0 : 'auto', zIndex: mobileView === 'detail' ? 50 : 'auto', width: '100%'}}
      >
        <div className='md:hidden h-14 flex items-center px-4 border-b bg-white flex-shrink-0 z-10'>
          <button onClick={(e) => {e.preventDefault();
            e.stopPropagation();
            setMobileView('list')
          }} className='text-indigo-600 font-bold items-center flex gap-2'>
            <IoMdArrowRoundBack size={18}/> Back
          </button>
        </div>

        <div className='flex-1 flex flex-col min-h-0 overflow-hidden'>
          <Chat>
            <ChatHeader
           onBack={() => {
            setMobileView('list')
           }}
          />
          <MessageList/>
          <MessageInput/>
          </Chat>
        </div>
      </div>
    </>
  )
}

// helper function
function TabButton({active, onClick, icon, label}) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center p-2 w-full transition-all ${active ? 'text-indigo-400' : 'text-gray-500'}`}>
      <span className='text-xl items-center flex justify-center'>{icon}</span>
      <span className='text-[10px] uppercase font-bold mt-1'>{label}</span>
    </button>
  )
}

function LoginHandler({SDKAppID, userId, userSig}) {
  const {status} = useLoginState(
    {
      SDKAppID: parseInt(SDKAppID),
      userID,
      userSig
    }
  );
  if(status === LoginStatus.ERROR) {
    return (
      <div className='absolute inset-0 bg-white z-[100] flex items-center justify-center font-bold text-red-500'>
        Sync Error. Please Refresh
      </div>
    )
  }
}

function LoadingScreen() {
  return (
    <div className='h-screen w-full flex items-center justify-center bg-white font-medium text-indigo-600 tracking-widest'>
      LOADING...
    </div>
  )
}

export default ChatWindow;
