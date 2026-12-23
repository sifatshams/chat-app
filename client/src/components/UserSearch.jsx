import { LoaderCircle, Search, User, UserPlus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useContactListState } from 'tuikit-atomicx-react';
import { searchUsers } from '../services/userServices';

const UserSearch = () => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingUser, setAddingUser] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const { addFriend } = useContactListState();

  const currentUserId = localStorage.getItem('trtc_userId') || '';
  const requestId = useRef(0);

  useEffect(() => {
    const cleanQuery = query.trim();
    const currentRequest = ++requestId.current;

    if (cleanQuery.length < 2) {
      // oxlint-disable-next-line react/set-state-in-effect
      setUsers([]);
      setLoading(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    const timer = setTimeout(async () => {
      try {
        const response = await searchUsers(cleanQuery);

        if (currentRequest !== requestId.current) return;

        const filteredUsers = (response.users || []).filter(
          (user) => user.userId?.toLowerCase() !== currentUserId.toLowerCase(),
        );

        setUsers(filteredUsers);
      } catch (err) {
        if (currentRequest !== requestId.current) return;

        setUsers([]);
        setError(err.message || 'Unable to search users.');
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, currentUserId]);

  const handleAddFriend = async (userId) => {
    if (!userId || addingUser) return;

    setAddingUser(userId);
    setError('');
    setMessage('');

    try {
      await addFriend({
        userID: userId,
        addSource: 'AddSource_Type_Web',
        wording: 'Hello! I would like to add you as a friend.',
      });

      setMessage(`Friend request sent to ${userId}.`);

      setUsers((previous) => previous.filter((user) => user.userId !== userId));
    } catch (err) {
      setError(err?.message || 'Unable to send friend request.');
    } finally {
      setAddingUser('');
    }
  };

  const clearSearch = () => {
    requestId.current += 1;
    setQuery('');
    setUsers([]);
    setLoading(false);
    setError('');
    setMessage('');
    setIsFocused(false);
  };

  const showSuggestions = isFocused && query.trim().length >= 2;

  return (
    <div className="relative z-20 w-full min-w-0">
      <label
        htmlFor="user-search"
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        Find people
      </label>

      <div className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id="user-search"
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setMessage('');
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setTimeout(() => setIsFocused(false), 150);
          }}
          placeholder="Search by name or user ID..."
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls="user-search-results"
          className="h-11 w-full min-w-0 rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-10 text-sm text-gray-800 outline-none transition hover:border-gray-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        />

        {query && (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={clearSearch}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <p className="mt-1.5 text-xs text-gray-400">
        Type at least 2 characters to find people.
      </p>

      {message && (
        <p role="status" className="mt-2 break-words text-xs text-green-600">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-2 break-words text-xs text-red-600">
          {error}
        </p>
      )}

      {showSuggestions && (
        <div
          id="user-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-full z-[100] mt-2 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 p-5 text-sm text-gray-500">
              <LoaderCircle
                size={17}
                className="animate-spin text-indigo-600"
              />
              Searching users...
            </div>
          ) : users.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {users.map((user) => (
                <li
                  key={user.userId}
                  role="option"
                  aria-selected="false"
                  className="flex min-w-0 items-center justify-between gap-2 p-3 transition hover:bg-indigo-50/50"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                      <User size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-800">
                        {user.nickName || user.userId}
                      </p>

                      <p className="truncate text-xs text-gray-400">
                        @{user.userId}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleAddFriend(user.userId)}
                    disabled={Boolean(addingUser)}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addingUser === user.userId ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <UserPlus size={14} />
                    )}
                    Add
                  </button>
                </li>
              ))}
            </ul>
          ) : !error ? (
            <p className="p-5 text-center text-sm text-gray-500">
              No users found.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default UserSearch;
