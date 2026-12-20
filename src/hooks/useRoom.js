import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase.js';

/**
 * Live subscription to a room.
 *  pub      – public room state (null while loading / missing)
 *  hand     – my private chits (array of category ids)
 *  pending  – chit just passed to me (category id) or null
 *  status   – 'loading' | 'ready' | 'missing' | 'error'
 */
export function useRoom(code, uid) {
  const [pub, setPub] = useState(null);
  const [hand, setHand] = useState([]);
  const [pending, setPending] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!code || !uid || !db) return undefined;
    setStatus('loading');
    setPub(null);
    setHand([]);
    setPending(null);

    const onErr = () => setStatus('error');
    const unsubPub = onValue(
      ref(db, `rooms/${code}/pub`),
      (snap) => {
        if (!snap.exists()) {
          setPub(null);
          setStatus('missing');
        } else {
          setPub(snap.val());
          setStatus('ready');
        }
      },
      onErr
    );
    const unsubHand = onValue(
      ref(db, `rooms/${code}/hands/${uid}`),
      (snap) => setHand(Array.isArray(snap.val()) ? snap.val() : snap.val() ? Object.values(snap.val()) : []),
      () => {}
    );
    const unsubPending = onValue(
      ref(db, `rooms/${code}/pending/${uid}`),
      (snap) => setPending(snap.val() || null),
      () => {}
    );
    return () => {
      unsubPub();
      unsubHand();
      unsubPending();
    };
  }, [code, uid]);

  return { pub, hand, pending, status };
}
