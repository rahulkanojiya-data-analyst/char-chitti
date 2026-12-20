import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Landing from './components/Landing.jsx';
import Lobby from './components/Lobby.jsx';
import Game from './components/Game.jsx';
import { useRoom } from './hooks/useRoom.js';
import { ensureAuth, isConfigured } from './firebase.js';
import { createRoom, joinRoom, setupPresence, leaveRoom, startGame } from './lib/roomApi.js';
import { normalizeCode } from './lib/gameLogic.js';
import { AVATARS } from './components/Avatar.jsx';
import { isMuted, setMuted, unlockAudio } from './lib/sound.js';

const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      if (v === null || v === undefined) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
};

function setUrlRoom(code) {
  try {
    const url = new URL(window.location.href);
    if (code) url.searchParams.set('room', code);
    else url.searchParams.delete('room');
    window.history.replaceState({}, '', url);
  } catch {
    /* ignore */
  }
}

export default function App() {
  const [uid, setUid] = useState(null);
  const [authError, setAuthError] = useState('');
  const [name, setName] = useState(store.get('cc_name') || '');
  const [avatar, setAvatar] = useState(store.get('cc_avatar') || AVATARS[0].id);
  const [code, setCode] = useState(null);
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [muted, setMutedState] = useState(isMuted());

  // Unlock Web Audio on the first touch/click (required by mobile browsers)
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Anonymous sign-in + read ?room= invite / resume saved room
  useEffect(() => {
    const fromUrl = normalizeCode(new URLSearchParams(window.location.search).get('room'));
    if (fromUrl.length === 6) setInviteCode(fromUrl);
    if (!isConfigured) return;
    ensureAuth()
      .then((user) => {
        setUid(user.uid);
        const saved = store.get('cc_room');
        const resume = fromUrl.length === 6 ? fromUrl : saved;
        if (resume && resume.length === 6) setCode(resume);
      })
      .catch((e) =>
        setAuthError(
          e?.code === 'auth/operation-not-allowed' || e?.code === 'auth/admin-restricted-operation'
            ? 'Enable "Anonymous" sign-in in Firebase Authentication.'
            : 'Could not sign in to Firebase. Check your config in src/firebase.js.'
        )
      );
  }, []);

  const { pub, hand, pending, status } = useRoom(code, uid);

  // Presence (online/offline)
  useEffect(() => {
    if (!code || !uid || status !== 'ready') return undefined;
    return setupPresence(code, uid);
  }, [code, uid, status]);

  // Persist room code for refresh-resume
  useEffect(() => {
    if (code && status === 'ready' && pub?.players?.[uid]) {
      store.set('cc_room', code);
      setUrlRoom(code);
    }
  }, [code, status, pub, uid]);

  const exitRoom = useCallback((msg) => {
    store.set('cc_room', null);
    setCode(null);
    setUrlRoom(null);
    if (msg) setError(msg);
  }, []);

  // Room deleted / I'm not a member → back to landing (keep invite)
  useEffect(() => {
    if (!code) return;
    if (status === 'missing') {
      setInviteCode('');
      exitRoom('That room no longer exists.');
    } else if (status === 'ready' && uid && pub && !pub.players?.[uid]) {
      // Opened an invite link (or old resume) while not a member yet – show join screen
      store.set('cc_room', null);
      setInviteCode(code);
      setCode(null);
    } else if (status === 'error') {
      exitRoom('Could not reach the room. Check your connection and Firebase rules.');
    }
  }, [status, pub, uid, code, exitRoom]);

  const saveProfile = () => {
    store.set('cc_name', name.trim());
    store.set('cc_avatar', avatar);
  };

  const handleCreate = async () => {
    setBusy(true);
    setError('');
    unlockAudio();
    saveProfile();
    try {
      const c = await createRoom({ uid, name, avatar });
      setCode(c);
    } catch (e) {
      setError(e.message || 'Could not create room.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (rawCode) => {
    setBusy(true);
    setError('');
    unlockAudio();
    saveProfile();
    try {
      const c = await joinRoom({ code: normalizeCode(rawCode), uid, name, avatar });
      setCode(c);
    } catch (e) {
      setError(e.message || 'Could not join room.');
    } finally {
      setBusy(false);
    }
  };

  const handleStart = async () => {
    setBusy(true);
    setError('');
    try {
      await startGame({ code, pub });
    } catch (e) {
      setError(e.message || 'Could not start the game.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    const running = pub && pub.status !== 'lobby' && pub.status !== 'ended';
    if (!window.confirm(running ? 'Leave now? This ends the game for everyone.' : 'Leave this room?')) return;
    try {
      await leaveRoom({ code, uid, pub });
    } catch {
      /* ignore */
    }
    exitRoom();
  };

  // From the final scoreboard: start a brand-new room as host.
  const handleNewRoom = async () => {
    const me = pub?.players?.[uid] || {};
    const nm = name.trim() || me.name || 'Player';
    const av = me.avatar || avatar;
    setBusy(true);
    setError('');
    try {
      exitRoom();
      setName(nm);
      const c = await createRoom({ uid, name: nm, avatar: av });
      setCode(c);
    } catch (e) {
      setError(e.message || 'Could not create a new room.');
    } finally {
      setBusy(false);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) unlockAudio();
  };

  let body;
  if (!code) {
    body = (
      <Landing
        name={name}
        setName={setName}
        avatar={avatar}
        setAvatar={setAvatar}
        inviteCode={inviteCode}
        busy={busy || (isConfigured && !uid && !authError)}
        error={authError || error}
        onCreate={handleCreate}
        onJoin={handleJoin}
      />
    );
  } else if (status === 'loading' || !pub) {
    body = <p className="bob mt-20 text-center text-xl font-semibold">Connecting to room {code}… 🃏</p>;
  } else if (pub.status === 'lobby') {
    body = <Lobby code={code} pub={pub} uid={uid} onStart={handleStart} busy={busy} error={error} />;
  } else {
    body = <Game code={code} pub={pub} uid={uid} hand={hand} pending={pending} onNewRoom={handleNewRoom} onHome={() => exitRoom()} />;
  }

  return (
    <div className="felt min-h-full">
      <Header
        code={code}
        round={pub?.status !== 'lobby' ? pub?.round || 0 : 0}
        muted={muted}
        onToggleMute={toggleMute}
        onLeave={code ? handleLeave : null}
      />
      {body}
    </div>
  );
}
