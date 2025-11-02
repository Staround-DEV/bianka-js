// Skeleton unit test for signing
import { md5Hex, hmacSHA256Hex, toSortedString } from '../src/utils/crypto';

async function run() {
  console.assert(md5Hex('123') === '202cb962ac59075b964b07152d234b70', 'md5 123');
  const sig = await hmacSHA256Hex('key', 'data');
  console.assert(typeof sig === 'string' && sig.length === 64, 'hmac len');
  console.assert(toSortedString({b:'2',a:'1'}) === 'a:1\nb:2', 'sorted');
}
run();

