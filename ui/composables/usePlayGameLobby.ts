import { computed,watch,useI18n,useRoute,useAuthStore,useRouter,useLocalePath,onMounted,ref,toValue,context } from "#imports";
import type { PlayGameRoomPlayer, PlayGameRoomSummary } from "~/shared/play-game-multiplayer";
import { usePlayGameMultiplayer, readStoredReconnectToken } from "#imports";

export interface PlayGameLobbyStartContext {
  mp: any;
  roomId: string;
  playerId: string;
  players: PlayGameRoomPlayer[];
  isHost: boolean;
}

export interface UsePlayGameLobbyOptions {
  maxPlayers?: number;
  minPlayers?: number;
  roomQueryKey?: string;
  autoConnectFromQuery?: boolean;
}

export function usePlayGameLobby(
  playGameSlug: MaybeRefOrGetter<string>,
  options: UsePlayGameLobbyOptions = {},
) {
  const maxPlayers = options.maxPlayers ?? 2;
  const minPlayers = options.minPlayers ?? maxPlayers;
  const roomQueryKey = options.roomQueryKey ?? "room";
  const autoConnectFromQuery = options.autoConnectFromQuery ?? true;

  const route = useRoute();
  const router = useRouter();
  const localePath = useLocalePath();
  const authStore = useAuthStore();
  const { t } = useI18n();

  const mp = usePlayGameMultiplayer(playGameSlug);
  const joinRoomInput = ref("");
  const busy = ref(false);
  const errorMessage = ref("");
  const linkCopied = ref(false);
  const roomIdCopied = ref(false);
  let linkCopiedTimer: ReturnType<typeof setTimeout> | null = null;
  let roomIdCopiedTimer: ReturnType<typeof setTimeout> | null = null;

  const defaultPlayerName = computed(() => {
    const user = authStore.user ?? authStore.currentUser;
    return user?.displayName?.trim() || user?.username?.trim() || t("playGames.lobby.defaultPlayerName");
  });

  const sortedPlayers = computed(() =>
    [...mp.players.value].sort((a, b) => a.joinedAt - b.joinedAt),
  );

  const isHost = computed(() => {
    if (!mp.playerId.value || !sortedPlayers.value.length) return false;
    const hostId = sortedPlayers.value[0]?.id;
    return hostId === mp.playerId.value;
  });

  const isConnected = computed(() => mp.connectionState.value === "connected");
  const isReconnecting = computed(() => mp.connectionState.value === "reconnecting");
  const isConnecting = computed(() => mp.connectionState.value === "connecting");
  const isInRoom = computed(() =>
    Boolean(mp.roomId.value && (isConnected.value || isReconnecting.value)),
  );
  const showRoomPanel = computed(() =>
    Boolean(mp.roomId.value && (isInRoom.value || isConnecting.value)),
  );

  const playerSlots = computed(() => {
    const slots: Array<PlayGameRoomPlayer | null> = sortedPlayers.value.slice(0, maxPlayers) as Array<
      PlayGameRoomPlayer | null
    >;
    while (slots.length < maxPlayers) slots.push(null);
    return slots;
  });

  const onlinePlayerCount = computed(
    () => sortedPlayers.value.filter((player) => player.connectionStatus !== "disconnected").length,
  );

  const canStart = computed(
    () =>
      isHost.value
      && isConnected.value
      && sortedPlayers.value.length >= minPlayers
      && onlinePlayerCount.value >= minPlayers,
  );

  const waitingForPlayers = computed(
    () => isInRoom.value && sortedPlayers.value.length < minPlayers,
  );

  const roomShareUrl = computed(() => {
    if (!import.meta.client || !mp.roomId.value) return "";
    const path = context.path||"/";
    const url = new URL(path, location.origin);
    url.searchParams.set(roomQueryKey, mp.roomId.value);
    return url.toString();
  });

  function setError(message: string) {
    errorMessage.value = message;
  }

  function mapSocketError(message: string) {
    if (message === "Room not found") return t("playGames.lobby.errors.roomNotFound");
    if (message === "Room is full") return t("playGames.lobby.errors.roomFull");
    return t("playGames.lobby.errors.joinFailed");
  }

  watch(
    () => mp.lastError.value,
    (message) => {
      if (!message) return;
      setError(mapSocketError(message));
    },
  );

  function clearError() {
    errorMessage.value = "";
  }

  async function createRoom() {
    busy.value = true;
    clearError();
    try {
      const room = await mp.createRoom(maxPlayers);
      if (!room) {
        setError(t("playGames.lobby.errors.createFailed"));
        return;
      }
      mp.connect(room.id, defaultPlayerName.value);
      await syncRoomQuery(room.id);
    } finally {
      busy.value = false;
    }
  }

  async function joinRoom(roomId?: string) {
    const target = (roomId ?? joinRoomInput.value).trim();
    if (!target) return;

    busy.value = true;
    clearError();
    try {
      const slug = toValue(playGameSlug);
      const storedReconnectToken = readStoredReconnectToken(slug, target);

      const { doApi } = await import("#imports");
      const summary = await doApi.get<PlayGameRoomSummary>(`/api/play-games/rooms/${target}`);
      if (!summary) {
        setError(t("playGames.lobby.errors.roomNotFound"));
        return;
      }

      const seatsTaken = summary.players.length >= summary.maxPlayers;
      if (seatsTaken && !storedReconnectToken) {
        setError(t("playGames.lobby.errors.roomFull"));
        return;
      }

      mp.connect(target, defaultPlayerName.value);
      await syncRoomQuery(target);
      joinRoomInput.value = "";
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message === t("playGames.lobby.errors.roomNotFound")) {
        setError(t("playGames.lobby.errors.roomNotFound"));
      } else if (message === t("playGames.lobby.errors.roomFull")) {
        setError(t("playGames.lobby.errors.roomFull"));
      } else {
        setError(t("playGames.lobby.errors.joinFailed"));
      }
    } finally {
      busy.value = false;
    }
  }

  async function syncRoomQuery(roomId: string) {
    if (!import.meta.client) return;
    await router.replace({
      path: localePath(route.path),
      query: { ...route.query, [roomQueryKey]: roomId },
    });
  }

  async function clearRoomQuery() {
    if (!import.meta.client) return;
    const query = { ...route.query };
    delete query[roomQueryKey];
    await router.replace({ path: localePath(route.path), query });
  }

  async function copyShareLink() {
    if (!roomShareUrl.value) return;
    try {
      await navigator.clipboard.writeText(roomShareUrl.value);
      linkCopied.value = true;
      if (linkCopiedTimer) clearTimeout(linkCopiedTimer);
      linkCopiedTimer = setTimeout(() => {
        linkCopied.value = false;
        linkCopiedTimer = null;
      }, 2000);
    } catch {
      setError(t("playGames.lobby.errors.copyFailed"));
    }
  }

  async function copyRoomId() {
    const roomId = mp.roomId.value;
    if (!roomId) return;
    try {
      await navigator.clipboard.writeText(roomId);
      roomIdCopied.value = true;
      if (roomIdCopiedTimer) clearTimeout(roomIdCopiedTimer);
      roomIdCopiedTimer = setTimeout(() => {
        roomIdCopied.value = false;
        roomIdCopiedTimer = null;
      }, 2000);
    } catch {
      setError(t("playGames.lobby.errors.copyFailed"));
    }
  }

  function buildStartContext(): PlayGameLobbyStartContext | null {
    if (!mp.roomId.value || !mp.playerId.value) return null;
    return {
      mp,
      roomId: mp.roomId.value,
      playerId: mp.playerId.value,
      players: sortedPlayers.value,
      isHost: isHost.value,
    };
  }

  function leaveRoom() {
    mp.leaveRoom();
    joinRoomInput.value = "";
    clearError();
    void clearRoomQuery();
  }

  onMounted(() => {
    if (!autoConnectFromQuery || !import.meta.client) return;
    const roomFromQuery = route.query[roomQueryKey];
    if (typeof roomFromQuery === "string" && roomFromQuery.trim()) {
      joinRoomInput.value = roomFromQuery.trim();
      void joinRoom(roomFromQuery.trim());
    }
  });

  return {
    mp,
    joinRoomInput,
    busy,
    errorMessage,
    linkCopied,
    roomIdCopied,
    defaultPlayerName,
    sortedPlayers,
    isHost,
    isConnected,
    isReconnecting,
    isConnecting,
    isInRoom,
    showRoomPanel,
    playerSlots,
    canStart,
    waitingForPlayers,
    roomShareUrl,
    maxPlayers,
    minPlayers,
    createRoom,
    joinRoom,
    copyShareLink,
    copyRoomId,
    buildStartContext,
    leaveRoom,
    clearError,
  };
}
