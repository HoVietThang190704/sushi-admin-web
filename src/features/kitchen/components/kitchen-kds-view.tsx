'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowsIn,
  ArrowsOut,
  CookingPot,
  Fire,
  SpeakerHigh,
  SpeakerSlash,
} from '@phosphor-icons/react';
import {
  App,
  Spin,
  AdminDataPanel,
  AdminEmptyState,
  AdminMetricGrid,
  AdminPageHeader,
  ArrowsClockwise,
} from '@/components/ui';
import {
  useOrders,
  useUpdateOrderStatus,
  type Order,
  type OrderStatus,
} from '@/features/orders';
import { useTranslation } from '@/lib/i18n';
import {
  KitchenTicketCard,
  resolveKitchenQueueTimestamp,
} from './kitchen-ticket-card';

type KitchenColumnKey = 'CONFIRMED' | 'PREPARING';

export function KitchenKdsView() {
  const { t } = useTranslation();
  const { message } = App.useApp();

  const [mobileTab, setMobileTab] = useState<KitchenColumnKey>('CONFIRMED');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isKdsFocus, setIsKdsFocus] = useState<boolean>(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const audioCtxRef = useRef<AudioContext | null>(null);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => undefined);
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playChime = useCallback(() => {
    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };

      playTone(660, now, 0.16);
      playTone(880, now + 0.14, 0.24);
    } catch {
      // Ignore transient Web Audio errors
    }
  }, [ensureAudioContext]);

  // Unlock iPad/Safari AudioContext on first user touch/click anywhere on the screen
  useEffect(() => {
    const unlock = () => {
      if (soundEnabled) {
        ensureAudioContext();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
    };
  }, [ensureAudioContext, soundEnabled]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Query active kitchen statuses directly (no date lock -> works across midnight & >100 daily orders)
  const confirmedQuery = useOrders({ status: 'CONFIRMED', limit: 100 });
  const preparingQuery = useOrders({ status: 'PREPARING', limit: 100 });

  const isLoading = confirmedQuery.isLoading || preparingQuery.isLoading;
  const isFetching = confirmedQuery.isFetching || preparingQuery.isFetching;

  const handleRefresh = () => {
    void confirmedQuery.refetch();
    void preparingQuery.refetch();
  };

  const updateStatusMutation = useUpdateOrderStatus();

  // Refresh elapsed wait-time badges every 30s
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Sync Escape key & native fullscreen exit with KDS Focus Mode
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsKdsFocus(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isKdsFocus) {
        setIsKdsFocus(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isKdsFocus]);

  // Sort FIFO by kitchen queue entry time (oldest waiting tickets first)
  const confirmedOrders = useMemo(
    () =>
      [...(confirmedQuery.data?.items ?? [])].sort(
        (a, b) =>
          resolveKitchenQueueTimestamp(a) - resolveKitchenQueueTimestamp(b),
      ),
    [confirmedQuery.data?.items],
  );

  const preparingOrders = useMemo(
    () =>
      [...(preparingQuery.data?.items ?? [])].sort(
        (a, b) =>
          resolveKitchenQueueTimestamp(a) - resolveKitchenQueueTimestamp(b),
      ),
    [preparingQuery.data?.items],
  );

  // Play chime when a brand new CONFIRMED order arrives
  const seenConfirmedIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (confirmedQuery.isLoading) return;
    const currentIds = new Set(confirmedOrders.map((o) => o.id));
    if (seenConfirmedIdsRef.current === null) {
      seenConfirmedIdsRef.current = currentIds;
      return;
    }
    let hasNew = false;
    for (const id of currentIds) {
      if (!seenConfirmedIdsRef.current.has(id)) {
        hasNew = true;
        break;
      }
    }
    seenConfirmedIdsRef.current = currentIds;
    if (hasNew && soundEnabled) {
      playChime();
    }
  }, [confirmedOrders, confirmedQuery.isLoading, playChime, soundEnabled]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      const ctx = ensureAudioContext();
      if (ctx) {
        void ctx
          .resume()
          .then(() => playChime())
          .catch(() => undefined);
      }
    }
  };

  const handleToggleFullscreen = async () => {
    const next = !isKdsFocus;
    setIsKdsFocus(next);
    try {
      if (next && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen?.();
      }
    } catch {
      // iOS Safari may not support Fullscreen API; CSS fixed overlay still covers 100% viewport
    }
  };

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    try {
      setUpdatingOrderId(order.id);
      await updateStatusMutation.mutateAsync({
        orderId: order.id,
        input: { status: nextStatus },
      });
      message.success(
        nextStatus === 'PREPARING'
          ? `${t('kitchenPage.toastStartedPrep')} ${order.code}`
          : `${t('kitchenPage.toastMarkedReady')} ${order.code}`,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : t('kitchenPage.toastUpdateFailed');
      message.error(msg);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const totalActivePortions = useMemo(() => {
    const countItems = (list: Order[]) =>
      list.reduce(
        (acc, ord) =>
          acc + (ord.items?.reduce((s, it) => s + it.quantity, 0) ?? 0),
        0,
      );
    return countItems(confirmedOrders) + countItems(preparingOrders);
  }, [confirmedOrders, preparingOrders]);

  const ticketGridClass = isKdsFocus
    ? 'grid grid-cols-1 xl:grid-cols-2 gap-3'
    : 'grid grid-cols-1 2xl:grid-cols-2 gap-3';

  return (
    <div
      className={
        isKdsFocus
          ? 'fixed inset-0 z-50 bg-admin-bg overflow-y-auto p-4 sm:p-6 space-y-4'
          : 'space-y-4 sm:space-y-5 pb-8'
      }
    >
      {/* Standard Desktop AdminPageHeader with h-8 action buttons */}
      <AdminPageHeader
        title={t('kitchenPage.title')}
        subtitle={t('kitchenPage.subtitle')}
        extra={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                soundEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border-admin-border bg-admin-surface text-admin-text-muted hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <SpeakerHigh size={14} weight="fill" />
              ) : (
                <SpeakerSlash size={14} />
              )}
              <span className="hidden sm:inline">
                {soundEnabled
                  ? t('kitchenPage.soundOn')
                  : t('kitchenPage.soundOff')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                isKdsFocus
                  ? 'border-admin-gold/50 bg-admin-gold/15 text-admin-gold'
                  : 'border-admin-border bg-admin-surface text-admin-text-muted hover:text-white'
              }`}
            >
              {isKdsFocus ? <ArrowsIn size={14} /> : <ArrowsOut size={14} />}
              <span className="hidden sm:inline">
                {isKdsFocus
                  ? t('kitchenPage.exitFullscreen')
                  : t('kitchenPage.fullscreen')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="h-8 px-3 rounded-lg border border-admin-border bg-admin-surface hover:border-zinc-600 text-admin-text text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shrink-0"
            >
              <ArrowsClockwise
                size={14}
                className={`text-admin-text-muted ${isFetching ? 'animate-spin' : ''}`}
              />
              <span>{t('kitchenPage.refreshBtn')}</span>
            </button>
          </div>
        }
      />

      {/* Architectural 1px KPI Ledger Strip on Desktop */}
      <AdminMetricGrid
        columns={3}
        className="hidden lg:grid"
        items={[
          {
            key: 'confirmed',
            label: t('kitchenPage.colConfirmed'),
            value: confirmedOrders.length,
            valueClassName:
              confirmedOrders.length > 0 ? 'text-amber-400' : 'text-admin-text',
          },
          {
            key: 'preparing',
            label: t('kitchenPage.colPreparing'),
            value: preparingOrders.length,
            valueClassName:
              preparingOrders.length > 0
                ? 'text-emerald-400'
                : 'text-admin-text',
          },
          {
            key: 'portions',
            label: t('kitchenPage.totalPortionsLabel'),
            value: totalActivePortions,
            valueClassName: 'text-admin-gold',
          },
        ]}
      />

      {/* Mobile/Tablet Switcher (< lg) */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-admin-card border border-admin-border lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('CONFIRMED')}
          className={`h-9 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            mobileTab === 'CONFIRMED'
              ? 'bg-admin-surface text-white border border-admin-border'
              : 'text-admin-text-dim hover:text-admin-text'
          }`}
        >
          <CookingPot size={14} />
          <span>{t('kitchenPage.colConfirmed')}</span>
          <span className="px-1.5 py-0.5 rounded-full text-3xs font-mono bg-amber-500/20 text-amber-300">
            {confirmedOrders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('PREPARING')}
          className={`h-9 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            mobileTab === 'PREPARING'
              ? 'bg-admin-surface text-white border border-admin-border'
              : 'text-admin-text-dim hover:text-admin-text'
          }`}
        >
          <Fire size={14} />
          <span>{t('kitchenPage.colPreparing')}</span>
          <span className="px-1.5 py-0.5 rounded-full text-3xs font-mono bg-emerald-500/20 text-emerald-300">
            {preparingOrders.length}
          </span>
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Spin />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Column 1: CONFIRMED (Waiting to cook) */}
          <AdminDataPanel
            className={`flex flex-col min-h-[420px] ${
              mobileTab === 'CONFIRMED' ? 'flex' : 'hidden lg:flex'
            }`}
            toolbarClassName="py-2.5 flex items-center justify-between bg-amber-500/[0.04]"
            toolbar={
              <>
                <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-amber-300">
                  <CookingPot size={16} weight="fill" />
                  <span>{t('kitchenPage.colConfirmed')}</span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-xs font-semibold">
                  {confirmedOrders.length}
                </span>
              </>
            }
          >
            <div className="p-3 sm:p-4 flex-1 flex flex-col">
              {confirmedOrders.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-10">
                  <AdminEmptyState
                    icon={<CookingPot size={24} />}
                    title={t('kitchenPage.emptyConfirmedTitle')}
                    description={t('kitchenPage.emptyConfirmedDesc')}
                  />
                </div>
              ) : (
                <div className={ticketGridClass}>
                  {confirmedOrders.map((order) => (
                    <KitchenTicketCard
                      key={order.id}
                      order={order}
                      nowMs={nowMs}
                      isUpdating={updatingOrderId === order.id}
                      onStartPrep={(ord) =>
                        void handleStatusChange(ord, 'PREPARING')
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </AdminDataPanel>

          {/* Column 2: PREPARING (Cooking in progress) */}
          <AdminDataPanel
            className={`flex flex-col min-h-[420px] ${
              mobileTab === 'PREPARING' ? 'flex' : 'hidden lg:flex'
            }`}
            toolbarClassName="py-2.5 flex items-center justify-between bg-emerald-500/[0.04]"
            toolbar={
              <>
                <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-emerald-300">
                  <Fire size={16} weight="fill" />
                  <span>{t('kitchenPage.colPreparing')}</span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold">
                  {preparingOrders.length}
                </span>
              </>
            }
          >
            <div className="p-3 sm:p-4 flex-1 flex flex-col">
              {preparingOrders.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-10">
                  <AdminEmptyState
                    icon={<Fire size={24} />}
                    title={t('kitchenPage.emptyPreparingTitle')}
                    description={t('kitchenPage.emptyPreparingDesc')}
                  />
                </div>
              ) : (
                <div className={ticketGridClass}>
                  {preparingOrders.map((order) => (
                    <KitchenTicketCard
                      key={order.id}
                      order={order}
                      nowMs={nowMs}
                      isUpdating={updatingOrderId === order.id}
                      onMarkReady={(ord) =>
                        void handleStatusChange(ord, 'READY_FOR_PICKUP')
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </AdminDataPanel>
        </div>
      )}
    </div>
  );
}
