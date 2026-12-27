import { io, type Socket } from 'socket.io-client';
import { create } from 'zustand';

export interface ArenaPlayer {
  socket_id: string;
  token: string;
  name: string;
  score: number;
}

export interface MemeTemplate {
  id: string;
  image_url: string;
}

export interface VotingImageItem {
  submissionId: string;
  imageUrl?: string;
  captionText: string;
}

export interface RoundInfo {
  roundNumber: number;
  phase?: 'submitting' | 'voting' | 'reveal';
  roundEndsAt?: string | number;
}

interface RoomGeneratedPayload {
  code: string;
  host_id: string;
  gamestatus: 'lobby' | 'in-progress' | 'completed';
  players: ArenaPlayer[];
}

interface MemeArenaState {
  socket: Socket | null;
  connected: boolean;
  roomCode: string | null;
  playerToken: string | null;
  isHost: boolean;
  gamestatus: 'idle' | 'lobby' | 'in-progress' | 'completed';
  players: ArenaPlayer[];
  currentRound: RoundInfo | null;
  currentRoundImage: MemeTemplate | null;
  extraImages: MemeTemplate[];
  votingImages: VotingImageItem[];
  captionSubmitted: boolean;
  voteSubmitted: boolean;
  roundResults: ArenaPlayer[] | null;
  finalScores: ArenaPlayer[] | null;
  error: string | null;
  connect: () => void;
  createRoom: (name: string) => void;
  joinRoom: (name: string, roomCode: string) => void;
  startGame: () => void;
  requestExtraImage: () => void;
  submitCaption: (captionText: string) => void;
  submitVote: (votedForToken: string) => void;
  leaveRoom: () => void;
  clearError: () => void;
}

export const useMemeArenaStore = create<MemeArenaState>((set, get) => ({
  socket: null,
  connected: false,
  roomCode: null,
  playerToken: null,
  isHost: false,
  gamestatus: 'idle',
  players: [],
  currentRound: null,
  currentRoundImage: null,
  extraImages: [],
  votingImages: [],
  captionSubmitted: false,
  voteSubmitted: false,
  roundResults: null,
  finalScores: null,
  error: null,

  connect: () => {
    const existing = get().socket;
    if (existing) {
      if (!existing.connected) existing.connect();
      return;
    }

    const socket = io('/', {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      set({ connected: true, error: null });
    });

    socket.on('disconnect', () => {
      set({ connected: false });
    });

    socket.on('connect_error', () => {
      set({ connected: false, error: 'Unable to reach Meme Arena server on port 3000.' });
    });

    socket.on('appError', (payload: { message?: string }) => {
      set({ error: payload?.message || 'An arena error occurred.' });
    });

    socket.on('roomGenerated', (payload: RoomGeneratedPayload) => {
      set({
        roomCode: payload.code,
        playerToken: payload.host_id,
        isHost: true,
        gamestatus: payload.gamestatus,
        players: payload.players,
        error: null,
      });
    });

    socket.on('joinedRoom', (token: string) => {
      set((state) => ({
        playerToken: token,
        gamestatus: state.gamestatus === 'idle' ? 'lobby' : state.gamestatus,
        error: null,
      }));
    });

    socket.on('playerListUpdated', (payload: { players: ArenaPlayer[] }) => {
      set({ players: payload.players });
    });

    socket.on('gameStarted', () => {
      set({ gamestatus: 'in-progress', error: null });
    });

    socket.on('extraImages', (images: MemeTemplate[]) => {
      set({ extraImages: images || [] });
    });

    socket.on('currentRoundImage', (image: MemeTemplate | null) => {
      set({ currentRoundImage: image });
    });

    socket.on('roundStarted', (round: RoundInfo) => {
      set({
        gamestatus: 'in-progress',
        currentRound: round,
        votingImages: [],
        captionSubmitted: false,
        voteSubmitted: false,
        error: null,
      });
    });

    socket.on('captionSubmitted', () => {
      set({ captionSubmitted: true, error: null });
    });

    socket.on('votingImages', (images: VotingImageItem[]) => {
      set({ votingImages: images || [] });
    });

    socket.on('voteSubmitted', () => {
      set({ voteSubmitted: true, error: null });
    });

    socket.on('result', (players: ArenaPlayer[]) => {
      set({ roundResults: players, players });
    });

    socket.on('finalScore', (players: ArenaPlayer[]) => {
      set({ gamestatus: 'completed', finalScores: players, players });
    });

    set({ socket });
  },

  createRoom: (name) => {
    const { socket, connect } = get();
    if (!socket) {
      connect();
      setTimeout(() => get().socket?.emit('createRoom', { name }), 250);
      return;
    }
    socket.emit('createRoom', { name });
  },

  joinRoom: (name, roomCode) => {
    const { socket, playerToken, connect } = get();
    const normalized = roomCode.trim().toUpperCase();
    set({ roomCode: normalized });
    if (!socket) {
      connect();
      setTimeout(
        () => get().socket?.emit('joinRoom', { name, roomCode: normalized, token: playerToken ?? undefined }),
        250,
      );
      return;
    }
    socket.emit('joinRoom', { name, roomCode: normalized, token: playerToken ?? undefined });
  },

  startGame: () => {
    const { socket, roomCode, playerToken } = get();
    if (!socket || !roomCode || !playerToken) return;
    socket.emit('startGame', { roomCode, token: playerToken });
  },

  requestExtraImage: () => {
    const { socket, roomCode, playerToken } = get();
    if (!socket || !roomCode || !playerToken) return;
    socket.emit('extraImageGet', { roomCode, token: playerToken });
  },

  submitCaption: (captionText) => {
    const { socket, roomCode, playerToken, currentRoundImage } = get();
    if (!socket || !roomCode || !playerToken || !currentRoundImage) return;
    socket.emit('submitCaption', {
      roomCode,
      playerToken,
      imageId: currentRoundImage.id,
      captionText,
    });
  },

  submitVote: (votedForToken) => {
    const { socket, roomCode, playerToken } = get();
    if (!socket || !roomCode || !playerToken) return;
    socket.emit('submitVote', {
      roomCode,
      voterToken: playerToken,
      votedForToken,
    });
  },

  leaveRoom: () => {
    set({
      roomCode: null,
      playerToken: null,
      isHost: false,
      gamestatus: 'idle',
      players: [],
      currentRound: null,
      currentRoundImage: null,
      extraImages: [],
      votingImages: [],
      captionSubmitted: false,
      voteSubmitted: false,
      roundResults: null,
      finalScores: null,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
