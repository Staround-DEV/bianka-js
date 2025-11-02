import { parseH5SignatureParamsFromURL, createSignature, validateSignature } from '../src/live/h5';

async function run() {
  const url = 'https://play-live.bilibili.com/plugins-full/1234567?Timestamp=1650012983&Code=460803&Mid=110000345&Caller=bilibili&CodeSign=8c1fa83955d83960680277122bd31fd6f209a82787d57912c1d3817487bfc2ef';
  const p = parseH5SignatureParamsFromURL(url);
  const secret = 'NPRZADNURSKNGYDFMDKJOOTLQMGDHL';
  const sig = await createSignature(p, secret);
  console.assert(typeof sig === 'string' && sig.length === 64, 'h5 sig');
}
run();

