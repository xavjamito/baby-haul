import { FX, MARKETS } from '../data/catalog';

export function fmtMoney(value, currency, { compact = false } = {}) {
  if (value == null || Number.isNaN(value)) return '—';
  if (currency === 'PHP') {
    const v = Math.round(value);
    return `${compact ? '₱' : 'PHP '}${v.toLocaleString('en-US')}`;
  }
  if (currency === 'USD') {
    return `${compact ? '$' : 'USD '}${value.toFixed(2)}`;
  }
  const v = value >= 100 ? Math.round(value).toLocaleString('en-US') : value.toFixed(2);
  return `${compact ? '$' : 'SGD '}${v}`;
}

export function fmtMarketPrice(price, market, opts) {
  return fmtMoney(price, MARKETS[market].currency, opts);
}

/** Convert a price in `market`'s local currency into `currency`. */
export function convert(price, market, currency) {
  const inSGD = market === 'PH' ? price / FX.SGD_PHP : price;
  if (currency === 'SGD') return inSGD;
  if (currency === 'PHP') return inSGD * FX.SGD_PHP;
  if (currency === 'USD') return inSGD * FX.SGD_USD;
  return inSGD;
}

export function unitPriceLabel(product, price, market) {
  if (!product.unit || price == null) return null;
  const per = price / product.unit.count;
  const cur = MARKETS[market].currency;
  const v = cur === 'PHP' ? `₱${per.toFixed(per >= 10 ? 0 : 2)}` : `$${per.toFixed(2)}`;
  return `${v}/${product.unit.label}`;
}

export function daysAgo(ts) {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d} days ago`;
  const w = Math.round(d / 7);
  return w === 1 ? '1 week ago' : `${w} weeks ago`;
}
