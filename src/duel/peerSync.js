const ROOM_PREFIX = 'kids-ar-duel-v2-';

const PEER_CONFIG = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  }
};

function generateRoomCode() {
  return String(1000 + Math.floor(Math.random() * 9000));
}

/**
 * Creates a host duel room with a 4-digit code using lazy-loaded PeerJS (WebRTC).
 */
export async function createDuelRoom({ onReady, onConnected, onMessage, onDisconnected, onError } = {}) {
  const { Peer } = await import('peerjs');
  const code = generateRoomCode();
  const peerId = `${ROOM_PREFIX}${code}`;

  let peer = null;
  let conn = null;
  let destroyed = false;

  try {
    peer = new Peer(peerId, PEER_CONFIG);
  } catch (err) {
    onError?.('تعذّر تشغيل الاتصال بين الموبايلين هنا.');
    return { code, send: () => {}, destroy: () => {} };
  }

  peer.on('open', () => {
    if (destroyed) return;
    onReady?.(code);
  });

  peer.on('connection', (incoming) => {
    if (destroyed) {
      incoming.close();
      return;
    }
    if (conn && conn.open) {
      incoming.close();
      return;
    }
    conn = incoming;
    wireConnection(conn);
  });

  peer.on('error', (err) => {
    if (destroyed) return;
    if (err?.type === 'unavailable-id') {
      onError?.('الكود مستخدم حاليًا — جرّب إنشاء غرفة جديدة.');
    } else {
      onError?.('حصلت مشكلة في الاتصال — تأكد من الإنترنت أو جرّب وضع الموبايل الواحد.');
    }
  });

  function wireConnection(c) {
    c.on('open', () => {
      if (destroyed) return;
      onConnected?.();
    });
    c.on('data', (data) => {
      if (destroyed) return;
      onMessage?.(data);
    });
    c.on('close', () => {
      if (destroyed) return;
      onDisconnected?.();
    });
    c.on('error', () => {
      if (destroyed) return;
      onError?.('انقطع الاتصال مع المنافس.');
    });
  }

  return {
    code,
    send(payload) {
      if (conn && conn.open) {
        try {
          conn.send(payload);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    },
    destroy() {
      destroyed = true;
      try {
        conn?.close();
      } catch {
        // ignore
      }
      try {
        peer?.destroy();
      } catch {
        // ignore
      }
    }
  };
}

/**
 * Joins an existing 4-digit duel room using lazy-loaded PeerJS (WebRTC).
 */
export async function joinDuelRoom(rawCode, { onConnected, onMessage, onDisconnected, onError } = {}) {
  const code = String(rawCode || '').replace(/\D/g, '').slice(0, 4);
  if (code.length !== 4) {
    onError?.('اكتب كود مكوّن من 4 أرقام.');
    return { code, send: () => {}, destroy: () => {} };
  }

  const { Peer } = await import('peerjs');
  const hostId = `${ROOM_PREFIX}${code}`;

  let peer = null;
  let conn = null;
  let destroyed = false;
  let connected = false;

  const timeoutId = setTimeout(() => {
    if (!connected && !destroyed) {
      onError?.('ملقيناش الغرفة أو الشبكة قفلت الاتصال المباشر — تأكد من الكود أو العبوا على موبايل واحد.');
      cleanup();
    }
  }, 15000);

  function cleanup() {
    destroyed = true;
    clearTimeout(timeoutId);
    try {
      conn?.close();
    } catch {
      // ignore
    }
    try {
      peer?.destroy();
    } catch {
      // ignore
    }
  }

  try {
    peer = new Peer(PEER_CONFIG);
  } catch {
    clearTimeout(timeoutId);
    onError?.('تعذّر تشغيل الاتصال بين الموبايلين هنا.');
    return { code, send: () => {}, destroy: () => {} };
  }

  peer.on('open', () => {
    if (destroyed) return;
    conn = peer.connect(hostId, { reliable: true });

    conn.on('open', () => {
      if (destroyed) return;
      connected = true;
      clearTimeout(timeoutId);
      onConnected?.();
    });

    conn.on('data', (data) => {
      if (destroyed) return;
      onMessage?.(data);
    });

    conn.on('close', () => {
      if (destroyed) return;
      onDisconnected?.();
    });

    conn.on('error', () => {
      if (destroyed) return;
      clearTimeout(timeoutId);
      onError?.('تعذّر الاتصال بالغرفة — تأكد من الكود.');
    });
  });

  peer.on('error', () => {
    if (destroyed) return;
    clearTimeout(timeoutId);
    onError?.('ملقيناش الغرفة دي — تأكد إن الكود صح وإن المضيف فاتحها.');
  });

  return {
    code,
    send(payload) {
      if (conn && conn.open) {
        try {
          conn.send(payload);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    },
    destroy: cleanup
  };
}
