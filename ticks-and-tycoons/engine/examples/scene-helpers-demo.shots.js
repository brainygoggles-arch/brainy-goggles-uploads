import { ctx, C, FONT, fillAll, seg, E } from './core/lib.js';
import { L, T } from './core/timing.js';
import { buildCandles, makeChart } from './core/chart.js';
import { BOX, BOX_TALL, BUB, BUB_CENTER, header, hookHeadline, dimPanel, stamp, possibleFuture, bigNumber, timeline, lineChart, takeaway, compareBars } from './core/scene.js';
export function buildShots() {
  const { candles } = buildCandles({ start: 100, seed: 2, legs: [{ to: 112, n: 8 }, { to: 106, n: 4 }, { to: 118, n: 6 }] });
  const ch = makeChart(candles, BOX);
  const N = candles.length, v = ch.fit(0, N - 1, 0.1, { right: 8 });
  const s = [];
  s.push({ id: 'hook', at: 0, draw(lt) { fillAll(C.desk); ch.draw({ view: v, reveal: N }); hookHeadline('Why do 90% of', 'charts look like this?'); } });
  s.push({ id: 'hdr', at: 5, draw(lt, d, t) { fillAll(C.desk); ch.draw({ view: v, reveal: N }); dimPanel(0.6); header('CHAPTER 2', 'A very long chapter title that must shrink', 1); stamp('Fakeout', 5.2, t); possibleFuture(ch, [[N-1, candles[N-1].c],[N+3,121],[N+7,124]], seg(t,6,7), C.bull, 'Continuation?', 'possible'); possibleFuture(ch, [[N-1, candles[N-1].c],[N+3,113],[N+7,108]], seg(t,6.5,7.5), C.bear, 'Reversal?', 'also possible'); } });
  s.push({ id: 'num', at: 10, draw(lt) { fillAll(C.desk); bigNumber(lt, '-96%', 'Peak to bottom in 2 years', 'Company filings, 2001'); } });
  s.push({ id: 'tl', at: 15, draw(lt, d, t) { fillAll(C.desk); header('THE STORY', 'From garage to giant', 1); timeline(t, [{t:15.2,year:1994,label:'Starts in a garage',tone:'neutral'},{t:16,year:1997,label:'Goes public',tone:'up'},{t:16.8,year:2000,label:'Peak valuation',tone:'up'},{t:17.6,year:2001,label:'Crash',tone:'down'},{t:18.4,year:2008,label:'Comeback',tone:'up'}]); } });
  s.push({ id: 'line', at: 20, draw(lt) { fillAll(C.desk); header('THE PRICE', 'Real points, straight lines', 1); lineChart(seg(lt, 0.2, 2.5), [{x:'1997',v:1.5},{x:'1999',v:45},{x:'2000',v:106,note:'peak'},{x:'2001',v:5.97},{x:'2003',v:12}], { unit: '$', source: 'example only', decimals: 0 }); } });
  s.push({ id: 'bars', at: 25, draw(lt, d, t) { fillAll(C.desk); header('RISK VS REWARD', '1 : 3', 1); compareBars(t, 25.2, { label: 'Risk', value: 1, color: C.bear, caption: '₹100' }, { label: 'Reward', value: 3, color: C.bull, caption: '₹300' }); } });
  s.push({ id: 'take', at: 30, draw(lt, d, t) { fillAll(C.desk); takeaway(t, "Don't just ask where price is.", 'Ask if the steps', 'are still there.', 30.3, 31, 31.6); } });
  return { shots: s, cues: [], bubble: [{ t: 1, ...BUB, enter: true }, { t: 30.8, ...BUB_CENTER, dur: 0.8 }] };
}
