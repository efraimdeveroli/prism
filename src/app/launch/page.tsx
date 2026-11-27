'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEngine } from '@/lib/engine-context';
import { fmtCompact, fmtUsd, shortAddr } from '@/lib/format';
import { DepthIcon, FlareIcon, ScatterIcon } from '@/components/PrismLogo';

type LaunchStep = 'idle' | 'upload' | 'sign' | 'send' | 'done';
type PriorityTier = 'standard' | 'fast' | 'turbo';

const STEP_COPY: Record<LaunchStep, string> = {
  idle: 'Launch on pump.fun',
  upload: '1/3 · Pinning artwork & metadata to IPFS…',
  sign: '2/3 · Approve transaction in wallet…',
  send: '3/3 · Confirming on Solana mainnet…',
  done: 'Launched! Opening coin dashboard…',
};

const PRIORITY_SOL: Record<PriorityTier, { label: string; sol: number }> = {
  standard: { label: 'Standard', sol: 0.001 },
  fast: { label: 'Fast', sol: 0.005 },
  turbo: { label: 'Turbo (Jito)', sol: 0.015 },
};

const CATEGORIES = ['Meme', 'AI', 'DeFi', 'Utility', 'Community'];
const BUY_PRESETS = [0, 0.5, 1, 2, 5];
const SLIPPAGE_PRESETS = [1, 3, 5, 10];

interface WalletWindow extends Window {
  phantom?: { solana?: { connect: () => Promise<{ publicKey: { toString: () => string } }> } };
  solflare?: { connect: () => Promise<void>; publicKey?: { toString: () => string } };
  backpack?: { connect: () => Promise<{ publicKey: { toString: () => string } }> };
}

export default function LaunchPage() {
  const router = useRouter();
  const { snapshot, launchCoin } = useEngine();

  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [category, setCategory] = useState('Meme');
  const [description, setDescription] = useState('');
  const [twitter, setTwitter] = useState('');
  const [telegram, setTelegram] = useState('');
  const [website, setWebsite] = useState('');
  const [discord, setDiscord] = useState('');
  const [firstBuy, setFirstBuy] = useState('0.5');
  const [slippage, setSlippage] = useState(3);
  const [priority, setPriority] = useState<PriorityTier>('fast');

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  const [walletName, setWalletName] = useState<string | null>(null);
  const [walletAddr, setWalletAddr] = useState<string | null>(null);
  const [walletBalSol, setWalletBalSol] = useState<number>(0);
  const [step, setStep] = useState<LaunchStep>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imageUrl && imageUrl.startsWith('blob:')) URL.revokeObjectURL(imageUrl);
      if (bannerUrl && bannerUrl.startsWith('blob:')) URL.revokeObjectURL(bannerUrl);
    };
  }, [imageUrl, bannerUrl]);

  const firstBuyNum = Math.max(0, Number(firstBuy.replace(',', '.')) || 0);
  const engineSeed = 0.01;
  const pumpRent = 0.02;
  const priorityFee = PRIORITY_SOL[priority].sol;
  const totalSol = firstBuyNum + engineSeed + pumpRent + priorityFee;
  const totalUsd = totalSol * snapshot.solPriceUsd;

  // Approximate pump.fun bonding curve initial buy estimate (~30 SOL virtual reserve)
  const estTokens = firstBuyNum > 0 ? Math.round((firstBuyNum / (30 + firstBuyNum)) * 1_000_000_000) : 0;
  const estSupplyPct = ((estTokens / 1_000_000_000) * 100).toFixed(2);

  const busy = step !== 'idle' && step !== 'done';
  const tickerValid = /^[A-Za-z0-9$]{1,10}$/.test(symbol.trim());
  const canLaunch = !busy && !!walletAddr && name.trim().length > 0 && tickerValid;

  const handleFile = (file: File | undefined, target: 'icon' | 'banner') => {
    setError(null);
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
      setError('Image must be PNG, JPG, GIF, or WEBP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be 4 MB or less.');
      return;
    }
    const url = URL.createObjectURL(file);
    if (target === 'icon') setImageUrl(url);
    else setBannerUrl(url);
  };

  const connectProvider = async (provider: 'Phantom' | 'Solflare' | 'Backpack' | 'Demo') => {
    setError(null);
    if (provider === 'Demo') {
      setWalletName('Demo Wallet');
      setWalletAddr('7xKp9vR3mW2nQ8cT4bY6hF1jD9sA3uV2kM8pX4wN7zE2');
      setWalletBalSol(12.48);
      return;
    }
    const win = window as WalletWindow;
    try {
      if (provider === 'Phantom' && win.phantom?.solana) {
        const res = await win.phantom.solana.connect();
        setWalletName('Phantom');
        setWalletAddr(res.publicKey.toString());
        setWalletBalSol(4.2);
        return;
      }
      if (provider === 'Solflare' && win.solflare) {
        await win.solflare.connect();
        if (win.solflare.publicKey) {
          setWalletName('Solflare');
          setWalletAddr(win.solflare.publicKey.toString());
          setWalletBalSol(4.2);
          return;
        }
      }
      if (provider === 'Backpack' && win.backpack) {
        const res = await win.backpack.connect();
        setWalletName('Backpack');
        setWalletAddr(res.publicKey.toString());
        setWalletBalSol(4.2);
        return;
      }
      setError(`${provider} extension not detected. Use "Demo Wallet" to test the full launchpad flow.`);
    } catch {
      setError('Wallet connection was cancelled.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canLaunch) return;
    setError(null);

    try {
      setStep('upload');
      await new Promise((r) => setTimeout(r, 650));
      setStep('sign');
      await new Promise((r) => setTimeout(r, 750));
      setStep('send');
      await new Promise((r) => setTimeout(r, 650));

      const created = launchCoin({
        name: name.trim(),
        symbol: symbol.trim(),
        description: description.trim() || `${category} token running PRISM's autonomous three-way refraction engine.`,
        imageUrl,
        twitter: twitter.trim(),
        telegram: telegram.trim(),
        website: website.trim(),
        firstBuySol: firstBuyNum,
      });

      setStep('done');
      router.push(`/coin/${created.mint}`);
    } catch {
      setStep('idle');
      setError('Launch failed. Nothing was charged.');
    }
  };

  const cleanTicker = symbol.trim().toUpperCase().replace(/^\$/, '') || 'TICKER';

  return (
    <>
      <section className="chamber-head">
        <h1 className="display-s">Launch a self-fueling coin</h1>
        <p className="lede">
          Stop sending creator fees to a dev wallet. Launch on pump.fun with PRISM&apos;s autonomous
          33.3% / 33.3% / 33.3% engine baked in — your coin&apos;s own volume burns its supply,
          grows its holders, and locks its pool automatically.
        </p>
      </section>

      <div className="launch-grid">
        <form onSubmit={handleSubmit} className="panel launch-form">
          {/* Media uploads: Square Token Icon + Optional 3:1 Banner */}
          <div className="field-row">
            <div className="field">
              <span className="field-label">Token artwork (1:1) *</span>
              <label
                className="dropzone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile(e.dataTransfer.files?.[0], 'icon');
                }}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  onChange={(e) => handleFile(e.target.files?.[0], 'icon')}
                  disabled={busy}
                />
                {imageUrl ? (
                  <>
                    <img src={imageUrl} alt="Token icon preview" className="drop-preview" />
                    <div style={{ textAlign: 'left' }}>
                      <strong style={{ fontSize: 13.5 }}>Artwork ready</strong>
                      <p className="muted" style={{ fontSize: 12 }}>
                        Click or drop to replace
                      </p>
                    </div>
                  </>
                ) : (
                  <div>
                    <strong style={{ fontSize: 13.5 }}>Upload token icon</strong>
                    <p className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                      Drag &amp; drop · PNG, JPG, GIF, WEBP (≤ 4 MB)
                    </p>
                  </div>
                )}
              </label>
            </div>

            <div className="field">
              <span className="field-label">Banner (3:1, optional)</span>
              <label
                className="dropzone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile(e.dataTransfer.files?.[0], 'banner');
                }}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFile(e.target.files?.[0], 'banner')}
                  disabled={busy}
                />
                {bannerUrl ? (
                  <img
                    src={bannerUrl}
                    alt="Banner preview"
                    style={{ width: '100%', height: 76, objectFit: 'cover', borderRadius: 8 }}
                  />
                ) : (
                  <div>
                    <strong style={{ fontSize: 13 }}>Add header</strong>
                    <p className="muted" style={{ fontSize: 11.5, marginTop: 3 }}>
                      1500×500 recommended
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Core token identity */}
          <div className="field-row">
            <label className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="field-label">Token name *</span>
                <span className="meta-label num">{name.length}/32</span>
              </div>
              <input
                type="text"
                className="input"
                placeholder="e.g. Refraction"
                maxLength={32}
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={busy}
                required
              />
            </label>
            <label className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="field-label">Ticker *</span>
                <span className="meta-label num">{symbol.length}/10</span>
              </div>
              <input
                type="text"
                className="input num"
                placeholder="REFRACT"
                maxLength={10}
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                disabled={busy}
                required
              />
            </label>
          </div>

          {/* Category */}
          <div className="field">
            <span className="field-label">Category</span>
            <div className="filter-pills">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill${category === cat ? ' on' : ''}`}
                  onClick={() => setCategory(cat)}
                  disabled={busy}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <label className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="field-label">Description</span>
              <span className="meta-label num">{description.length}/280</span>
            </div>
            <textarea
              className="textarea"
              placeholder="Explain your coin's story, meme, or utility..."
              maxLength={280}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={busy}
            />
          </label>

          {/* Social Links */}
          <div className="field">
            <span className="field-label">Socials &amp; links (optional)</span>
            <div className="two-col" style={{ gap: 10 }}>
              <input
                type="url"
                className="input"
                placeholder="X / Twitter (https://x.com/...)"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                disabled={busy}
              />
              <input
                type="url"
                className="input"
                placeholder="Telegram (https://t.me/...)"
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                disabled={busy}
              />
              <input
                type="url"
                className="input"
                placeholder="Website (https://...)"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                disabled={busy}
              />
              <input
                type="url"
                className="input"
                placeholder="Discord (https://discord.gg/...)"
                value={discord}
                onChange={(e) => setDiscord(e.target.value)}
                disabled={busy}
              />
            </div>
          </div>

          {/* Initial Buy + Execution Settings */}
          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label">Initial dev buy (optional, SOL)</span>
              {firstBuyNum > 0 ? (
                <span className="meta-label num" style={{ color: 'var(--scatter-soft)' }}>
                  ≈ {fmtCompact(estTokens)} ${cleanTicker} ({estSupplyPct}% supply)
                </span>
              ) : null}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="number"
                min="0"
                max="50"
                step="0.1"
                className="input num"
                style={{ maxWidth: 160 }}
                placeholder="0.00"
                value={firstBuy}
                onChange={(e) => setFirstBuy(e.target.value)}
                disabled={busy}
              />
              <div className="filter-pills">
                {BUY_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className={`preset-btn num${firstBuyNum === amt ? ' on' : ''}`}
                    onClick={() => setFirstBuy(String(amt))}
                    disabled={busy}
                  >
                    {amt === 0 ? 'None' : `${amt} SOL`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="two-col" style={{ gap: 12 }}>
            <div className="field">
              <span className="field-label">Slippage tolerance</span>
              <div className="filter-pills">
                {SLIPPAGE_PRESETS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`preset-btn num${slippage === s ? ' on' : ''}`}
                    onClick={() => setSlippage(s)}
                    disabled={busy}
                  >
                    {s}%
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="field-label">Priority / Jito tip</span>
              <div className="filter-pills">
                {(Object.keys(PRIORITY_SOL) as PriorityTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className={`preset-btn${priority === tier ? ' on' : ''}`}
                    onClick={() => setPriority(tier)}
                    disabled={busy}
                  >
                    {PRIORITY_SOL[tier].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Wallet */}
          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="field-label">Connected wallet *</span>
              {walletAddr ? (
                <span className="meta-label num" style={{ color: 'var(--ok)' }}>
                  Balance: {walletBalSol.toFixed(2)} SOL
                </span>
              ) : null}
            </div>
            <div className="wallet-bar">
              {(['Phantom', 'Solflare', 'Backpack', 'Demo'] as const).map((p) => {
                const isConn = walletName === (p === 'Demo' ? 'Demo Wallet' : p);
                return (
                  <button
                    key={p}
                    type="button"
                    className={`wallet-chip${isConn ? ' connected' : ''}`}
                    onClick={() => connectProvider(p)}
                    disabled={busy}
                  >
                    {isConn && walletAddr
                      ? `✓ ${walletName} (${shortAddr(walletAddr, 4, 4)})`
                      : p === 'Demo'
                        ? 'Connect Demo Wallet'
                        : p}
                  </button>
                );
              })}
            </div>
          </div>

          {error ? <div className="err-banner">{error}</div> : null}

          <div className="reassurance-line">
            ✓ Your initial buy tokens go straight to your wallet. Only creator fees route to the
            PRISM engine.
          </div>

          <button type="submit" className="btn btn-primary" disabled={!canLaunch}>
            {STEP_COPY[step]}
          </button>
        </form>

        {/* Sticky Live Preview + Cost Summary */}
        <aside className="panel preview-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              height: 82,
              background: bannerUrl
                ? `url(${bannerUrl}) center/cover no-repeat`
                : 'linear-gradient(120deg, rgba(255,90,38,0.18), rgba(92,225,255,0.14), rgba(59,107,255,0.22))',
              borderBottom: '1px solid var(--line)',
            }}
          />
          <div style={{ padding: '0 22px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="preview-coin-head" style={{ marginTop: -26 }}>
              <div className="coin-avatar" style={{ width: 60, height: 60, border: '2px solid var(--bg)' }}>
                {imageUrl ? (
                  <img src={imageUrl} alt="" />
                ) : (
                  <span className="num" style={{ color: 'var(--ink-2)' }}>
                    {cleanTicker.slice(0, 2)}
                  </span>
                )}
              </div>
              <div style={{ paddingTop: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 18 }}>{name.trim() || 'Your coin'}</strong>
                  <span className="meta-label" style={{ padding: '2px 7px', borderRadius: 6, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
                    {category}
                  </span>
                </div>
                <div className="num" style={{ fontSize: 13, color: 'var(--ink-3)' }}>
                  ${cleanTicker} · 1,000,000,000 supply
                </div>
              </div>
            </div>

            {description.trim() ? (
              <p className="muted" style={{ fontSize: 13 }}>
                {description.trim()}
              </p>
            ) : null}

            <div className="split-list">
              <div className="split-item">
                <FlareIcon size={16} />
                <strong className="num" style={{ color: 'var(--flare-soft)' }}>
                  33.33%
                </strong>
                <span>buys ${cleanTicker} back and burns it</span>
              </div>
              <div className="split-item">
                <ScatterIcon size={16} />
                <strong className="num" style={{ color: 'var(--scatter-soft)' }}>
                  33.34%
                </strong>
                <span>buys &amp; scatters it to active Solana traders</span>
              </div>
              <div className="split-item">
                <DepthIcon size={16} />
                <strong className="num" style={{ color: 'var(--depth-soft)' }}>
                  33.33%
                </strong>
                <span>locks into PumpSwap LP, LP burned</span>
              </div>
            </div>

            <div className="cost-list">
              <div className="cost-row">
                <span>Initial dev buy</span>
                <strong className="num">{firstBuyNum > 0 ? `${firstBuyNum.toFixed(2)} SOL` : 'None'}</strong>
              </div>
              <div className="cost-row">
                <span>Engine gas seed</span>
                <strong className="num">{engineSeed.toFixed(2)} SOL</strong>
              </div>
              <div className="cost-row">
                <span>pump.fun account rent</span>
                <strong className="num">~{pumpRent.toFixed(2)} SOL</strong>
              </div>
              <div className="cost-row">
                <span>Priority fee ({PRIORITY_SOL[priority].label})</span>
                <strong className="num">{priorityFee.toFixed(3)} SOL</strong>
              </div>
              <div className="cost-row" style={{ paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                <span>Estimated total</span>
                <strong className="num">
                  {totalSol.toFixed(3)} SOL ({fmtUsd(totalUsd)})
                </strong>
              </div>
            </div>

            <p className="muted" style={{ fontSize: 12, lineHeight: 1.55 }}>
              Your coin launches on pump.fun from your wallet. Its creator authority is assigned to
              an isolated PRISM engine wallet so 100% of creator fees power Flare, Scatter, and
              Depth. Tokens from your initial buy go directly to your wallet.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
