import React, { useState } from 'react';
import { ArrowLeft, Check, Coins, Droplets, Sparkles } from 'lucide-react';
import { SHOP_ITEMS } from '../../data/catalog';
import { GlassBottle } from '../GlassBottle';
import type { BottleDesignId, PlayerSave, ShopItem } from '../../types/game';

interface ShopScreenProps {
  save: PlayerSave;
  onBack: () => void;
  onBuyOrEquip: (item: ShopItem) => void;
}

const CATEGORIES: { id: ShopItem['category']; label: string }[] = [
  { id: 'bottle', label: 'Bottles' },
  { id: 'liquid', label: 'Liquids' },
  { id: 'background', label: 'Scenery' },
  { id: 'effect', label: 'Effects' },
  { id: 'pour', label: 'Pouring' },
];

export const ShopScreen: React.FC<ShopScreenProps> = ({ save, onBack, onBuyOrEquip }) => {
  const [tab, setTab] = useState<ShopItem['category']>('bottle');
  const [notice, setNotice] = useState<string | null>(null);

  const items = SHOP_ITEMS.filter((i) => i.category === tab);

  const isOwned = (item: ShopItem) => {
    return (save.ownedItems[item.category] as string[]).includes(item.id);
  };

  const isEquipped = (item: ShopItem) => {
    return save.equipped[item.category] === item.id;
  };

  const handleAction = (item: ShopItem) => {
    const owned = isOwned(item);
    if (!owned && save.coins < item.price) {
      setNotice(`Need ${item.price - save.coins} more coins`);
      window.setTimeout(() => setNotice(null), 2000);
      return;
    }
    onBuyOrEquip(item);
  };

  return (
    <div className="relative z-10 flex h-dvh-safe w-full flex-col pt-safe pb-safe">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menu"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-xl text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-lg font-semibold tracking-wider text-white sm:text-xl">
              Shop
            </h1>
            <p className="text-xs text-sky-100/70">Optional cosmetic upgrades</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 font-mono text-sm text-amber-200 tabular-nums">
          <Coins className="h-4 w-4" />
          <span>{save.coins}</span>
        </div>
      </header>

      {/* Category tabs */}
      <div className="shrink-0 overflow-x-auto border-b border-white/8 px-4 py-3 sm:px-8">
        <div className="flex w-max items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setTab(c.id)}
              className={`min-h-[38px] whitespace-nowrap rounded-lg px-4 text-xs font-medium transition-colors ${
                tab === c.id
                  ? 'bg-cyan-400/22 text-white ring-1 ring-cyan-300/45'
                  : 'text-sky-100/70 hover:bg-white/6 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="pointer-events-none fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900/92 px-4 py-2 text-xs font-medium text-amber-200 ring-1 ring-amber-300/40">
          {notice}
        </div>
      )}

      <main className="winter-scroll flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const owned = isOwned(item);
            const equipped = isEquipped(item);
            const canAfford = save.coins >= item.price;

            return (
              <div
                key={`${item.category}-${item.id}`}
                className={`glass-surface flex flex-col justify-between rounded-2xl p-4 ${
                  equipped ? 'border-cyan-300/50 ring-1 ring-cyan-300/30' : ''
                }`}
              >
                <div>
                  {/* Live visual preview */}
                  <div className="relative mb-4 flex h-32 items-center justify-center overflow-hidden rounded-xl bg-slate-950/50">
                    {item.category === 'bottle' && (
                      <GlassBottle
                        bottle={[0, 3, 2, 4]}
                        index={0}
                        design={item.id as BottleDesignId}
                        liquidTheme={save.equipped.liquid}
                        isSelected={false}
                        isValidTarget={false}
                        isInvalidShake={false}
                        isHintSource={false}
                        isHintTarget={false}
                        showSymbols={save.settings.colorBlindSymbols}
                        width={54}
                        height={108}
                        staticOnly
                      />
                    )}
                    {item.category === 'liquid' && item.previewSwatches && (
                      <div className="flex items-end gap-2">
                        {item.previewSwatches.map((hex, i) => (
                          <div
                            key={hex}
                            className="w-8 rounded-lg shadow-lg"
                            style={{
                              height: 36 + i * 14,
                              background: `linear-gradient(180deg, ${hex}, ${hex}aa)`,
                              border: '1px solid rgba(255,255,255,0.28)',
                            }}
                          />
                        ))}
                      </div>
                    )}
                    {item.category === 'background' && item.previewImage && (
                      <img
                        src={item.previewImage}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    )}
                    {item.category === 'effect' && (
                      <Sparkles className="h-10 w-10 text-cyan-200/85" />
                    )}
                    {item.category === 'pour' && (
                      <Droplets className="h-10 w-10 text-sky-300/90" />
                    )}
                  </div>

                  <h2 className="text-sm font-semibold text-white">{item.name}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300/75">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4">
                  {equipped ? (
                    <div className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/18 text-xs font-semibold text-emerald-200">
                      <Check className="h-3.5 w-3.5" />
                      Equipped
                    </div>
                  ) : owned ? (
                    <button
                      type="button"
                      onClick={() => handleAction(item)}
                      className="glass-button h-10 w-full rounded-xl text-xs font-semibold text-cyan-100"
                    >
                      Equip
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAction(item)}
                      className={`flex h-10 w-full items-center justify-center gap-1.5 rounded-xl font-mono text-xs font-semibold ${
                        canAfford
                          ? 'primary-crystal-btn text-white'
                          : 'border border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5" />
                      <span>{item.price}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
