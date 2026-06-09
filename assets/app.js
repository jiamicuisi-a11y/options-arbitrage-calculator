const ids = [
  'spot', 'strike', 'call', 'put', 'days', 'rate', 'multiplier', 'fee', 'borrowRate',
  'k1', 'k2', 'boxDebit'
];

const el = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));

function number(id) {
  const value = Number(el[id].value);
  return Number.isFinite(value) ? value : 0;
}

function money(value, digits = 4) {
  if (!Number.isFinite(value)) return '-';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}`;
}

function yuan(value) {
  if (!Number.isFinite(value)) return '-';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)} 元`;
}

function setText(id, value, className = '') {
  const node = document.getElementById(id);
  node.textContent = value;
  node.className = className;
}

function annualizedRate(edgePerShare, capitalPerShare, days) {
  if (capitalPerShare <= 0 || days <= 0) return 0;
  return edgePerShare / capitalPerShare * 365 / days * 100;
}

function calculate() {
  const spot = number('spot');
  const strike = number('strike');
  const call = number('call');
  const put = number('put');
  const days = Math.max(number('days'), 0);
  const rate = number('rate') / 100;
  const borrowRate = number('borrowRate') / 100;
  const multiplier = Math.max(number('multiplier'), 1);
  const fee = Math.max(number('fee'), 0);
  const t = days / 365;
  const discountFactor = Math.exp(-rate * t);

  const intrinsic = Math.max(spot - strike, 0);
  const callDiscount = intrinsic - call;
  const gross = callDiscount * multiplier;
  const borrowCost = spot * multiplier * borrowRate * t;
  const net = gross - borrowCost - fee;
  const discountApr = annualizedRate(Math.max(net / multiplier, 0), Math.max(call, 0.0001), days);

  setText('callDiscount', money(callDiscount), callDiscount > 0 ? 'positive' : 'negative');
  setText('discountGross', yuan(gross), gross > 0 ? 'positive' : 'negative');
  setText('discountNet', `${yuan(net)}｜约 ${discountApr.toFixed(2)}% 年化`, net > 0 ? 'positive' : 'negative');
  setText(
    'discountStatus',
    net > 0 ? '扣成本后仍有套利空间' : callDiscount > 0 ? '有折价，但可能被成本吃掉' : '暂无深实值折价机会',
    net > 0 ? 'positive' : callDiscount > 0 ? 'neutral' : 'negative'
  );

  const cpDiff = call - put;
  const theoryDiff = spot - strike * discountFactor;
  const parityMispricing = cpDiff - theoryDiff;
  const parityEdgeGross = Math.abs(parityMispricing) * multiplier;
  const parityEdgeNet = parityEdgeGross - fee;

  setText('cpDiff', money(cpDiff));
  setText('theoryDiff', money(theoryDiff));
  setText('parityEdge', yuan(parityEdgeNet), parityEdgeNet > 0 ? 'positive' : 'negative');
  if (parityEdgeNet <= 0) {
    setText('parityStatus', '偏离不足，扣成本后没肉', 'negative');
  } else if (parityMispricing < 0) {
    setText('parityStatus', 'C-P 偏低：买合成、卖标的', 'positive');
  } else {
    setText('parityStatus', 'C-P 偏高：卖合成、买标的', 'positive');
  }

  const k1 = number('k1');
  const k2 = number('k2');
  const boxDebit = number('boxDebit');
  const spread = k2 - k1;
  const boxFair = spread * discountFactor;
  const boxEdge = (boxFair - boxDebit) * multiplier - fee;
  const boxApr = annualizedRate(Math.max((boxFair - boxDebit), 0), Math.max(boxDebit, 0.0001), days);

  setText('boxFair', money(boxFair), 'neutral');
  setText('boxEdge', `${yuan(boxEdge)}｜约 ${boxApr.toFixed(2)}% 年化`, boxEdge > 0 ? 'positive' : 'negative');
  if (spread <= 0) {
    setText('boxStatus', 'K2 必须大于 K1', 'negative');
  } else if (boxEdge > 0) {
    setText('boxStatus', 'Long Box 有套利空间', 'positive');
  } else if (boxDebit > boxFair) {
    setText('boxStatus', 'Long Box 太贵，可研究 Short Box', 'neutral');
  } else {
    setText('boxStatus', '扣成本后暂无明显机会', 'negative');
  }
}

function loadExample() {
  const values = {
    spot: 2.58,
    strike: 2.00,
    call: 0.52,
    put: 0.006,
    days: 28,
    rate: 2.0,
    multiplier: 10000,
    fee: 120,
    borrowRate: 4.0,
    k1: 2.00,
    k2: 2.60,
    boxDebit: 0.585
  };
  Object.entries(values).forEach(([key, value]) => { el[key].value = value; });
  calculate();
}

ids.forEach((id) => el[id].addEventListener('input', calculate));
document.getElementById('loadExample').addEventListener('click', loadExample);
calculate();
