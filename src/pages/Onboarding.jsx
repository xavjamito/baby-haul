import { useState } from 'react';
import { useStore } from '../store';
import { CATEGORIES, MARKETS } from '../data/catalog';
import { Logo } from '../components/ui';

const STEPS = ['Market', 'Categories', 'Alerts'];

function StepDot({ i, step }) {
  const done = step > i, active = step === i;
  return (
    <div className="flex items-center gap-2">
      <div className={`flex size-7 items-center justify-center rounded-full ${done || active ? 'bg-primary' : 'bg-line'}`}>
        {done ? (
          <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
            <path d="M1 5L4.5 8.5L12 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <span className={`text-[13px] font-bold ${active ? 'text-white' : 'text-fainter'}`}>{i + 1}</span>
        )}
      </div>
      <span className={`text-[12px] ${active ? 'font-semibold text-ink' : done ? 'font-medium text-primary' : 'font-medium text-fainter'}`}>
        {STEPS[i]}
      </span>
    </div>
  );
}

export default function Onboarding() {
  const store = useStore();
  const [step, setStep] = useState(0);
  const [market, setMarket] = useState('SG');
  const [cats, setCats] = useState(['diapers', 'formula', 'wipes']);
  const [saleAlerts, setSaleAlerts] = useState(true);

  const toggleCat = (id) =>
    setCats((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const finish = () => store.completeOnboarding({ market, categories: cats, saleAlerts });

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <div className="flex h-14 items-center justify-between border-b border-line bg-white px-5 sm:px-7">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="text-[17px] font-bold text-ink">BabyHaul</span>
        </div>
        <button onClick={finish} className="text-[13px] font-medium text-muted hover:text-brown">
          Skip setup →
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="flex w-full max-w-[720px] flex-col gap-7">
          <div className="flex items-center justify-center">
            <StepDot i={0} step={step} />
            <div className={`mx-2 h-[1.5px] w-8 sm:w-12 ${step > 0 ? 'bg-primary' : 'bg-line'}`} />
            <StepDot i={1} step={step} />
            <div className={`mx-2 h-[1.5px] w-8 sm:w-12 ${step > 1 ? 'bg-primary' : 'bg-line'}`} />
            <StepDot i={2} step={step} />
          </div>

          <div className="rounded-[18px] bg-white p-6 shadow-[0_4px_28px_rgba(0,0,0,.08)] sm:p-9">
            {step === 0 && (
              <>
                <div className="mb-7 text-center">
                  <div className="mb-2 text-[24px] font-bold tracking-[-0.4px] text-ink sm:text-[26px]">Where do you shop?</div>
                  <div className="text-[14px] text-muted">
                    Pick your home market — prices show in its currency. You can compare across the SG–PH border anytime.
                  </div>
                </div>
                <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Object.values(MARKETS).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMarket(m.id)}
                      className={`flex items-center gap-3 rounded-[14px] p-5 text-left ${
                        market === m.id ? 'border-2 border-primary bg-primary-soft' : 'border-[1.5px] border-line bg-white'
                      }`}
                    >
                      <span className="text-[28px]">{m.flag}</span>
                      <div>
                        <div className="text-[15px] font-semibold text-ink">{m.label}</div>
                        <div className="text-[12px] text-muted">Home currency {m.currency}</div>
                      </div>
                      {market === m.id && (
                        <div className="ml-auto flex size-5 items-center justify-center rounded-full bg-primary">
                          <svg width="10" height="8" viewBox="0 0 9 7" fill="none">
                            <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                <button onClick={() => setStep(1)} className="w-full rounded-xl bg-primary py-3.5 text-[15px] font-bold text-white hover:bg-primary-deep">
                  Continue →
                </button>
              </>
            )}

            {step === 1 && (
              <>
                <div className="mb-7 text-center">
                  <div className="mb-2 text-[24px] font-bold tracking-[-0.4px] text-ink sm:text-[26px]">What are you shopping for?</div>
                  <div className="text-[14px] text-muted">
                    Select all that apply — we'll track prices for these categories and alert you to deals.
                  </div>
                </div>
                <div className="mb-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {CATEGORIES.map((c) => {
                    const on = cats.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        onClick={() => toggleCat(c.id)}
                        className={`rounded-[14px] px-3 py-[18px] text-center ${
                          on ? 'border-2 border-primary bg-primary-soft' : 'border-[1.5px] border-line bg-white'
                        }`}
                      >
                        <div className="mb-2 text-[28px]">{c.emoji}</div>
                        <div className="text-[13px] font-semibold text-ink">{c.label}</div>
                        <div className="mt-1 text-[11px] text-muted">{c.sub}</div>
                        <div className={`mx-auto mt-2.5 flex size-4 items-center justify-center rounded-full ${on ? 'bg-primary' : 'bg-line'}`}>
                          {on && (
                            <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                              <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setStep(0)} className="rounded-xl bg-sand px-5 py-3 text-[14px] font-semibold text-primary">
                    ← Back
                  </button>
                  <button onClick={() => setStep(2)} className="flex-1 rounded-xl bg-primary py-3.5 text-[15px] font-bold text-white hover:bg-primary-deep">
                    Continue →
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="mb-7 text-center">
                  <div className="mb-2 text-[24px] font-bold tracking-[-0.4px] text-ink sm:text-[26px]">Stay ahead of the sales</div>
                  <div className="text-[14px] text-muted">
                    Get notified before double-day mega sales and when watchlist items hit your target price.
                  </div>
                </div>
                <button
                  onClick={() => setSaleAlerts((v) => !v)}
                  className={`mb-7 flex w-full items-center gap-4 rounded-[14px] p-5 text-left ${
                    saleAlerts ? 'border-2 border-primary bg-primary-soft' : 'border-[1.5px] border-line bg-white'
                  }`}
                >
                  <div className="flex size-11 items-center justify-center rounded-[10px] bg-amber-soft text-[20px]">🔔</div>
                  <div className="flex-1">
                    <div className="text-[14px] font-semibold text-ink">Sale & price-drop alerts</div>
                    <div className="mt-0.5 text-[12px] text-muted">
                      Upcoming sale reminders (per market) and target-price hits on your watchlist.
                    </div>
                  </div>
                  <div className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${saleAlerts ? 'bg-primary' : 'bg-line'}`}>
                    <div className={`absolute top-0.5 size-5 rounded-full bg-white transition-all ${saleAlerts ? 'left-[22px]' : 'left-0.5'}`} />
                  </div>
                </button>
                <div className="flex items-center gap-3">
                  <button onClick={() => setStep(1)} className="rounded-xl bg-sand px-5 py-3 text-[14px] font-semibold text-primary">
                    ← Back
                  </button>
                  <button onClick={finish} className="flex-1 rounded-xl bg-primary py-3.5 text-[15px] font-bold text-white hover:bg-primary-deep">
                    Start tracking prices
                  </button>
                </div>
              </>
            )}
          </div>

          {step > 0 && (
            <div className="flex items-center gap-3.5 rounded-[14px] border border-line bg-white px-5 py-4 opacity-80">
              <div className="flex size-7 items-center justify-center rounded-full bg-green-soft">
                <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
                  <path d="M1 5L4.5 8.5L12 1" stroke="#3D7A4B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="text-[13px] font-medium text-ink">
                Shopping in <strong>{MARKETS[market].label}</strong> · Home currency <strong>{MARKETS[market].currency}</strong>
              </div>
              <button onClick={() => setStep(0)} className="ml-auto text-[12px] font-medium text-primary">Edit</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
