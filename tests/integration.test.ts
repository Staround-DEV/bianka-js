// Integration test skeleton: API interactions
// Note: This test does not call real endpoints by default.
// Configure environment variables and un-comment code to run against real API.

async function run() {
  console.log('[integration] configure credentials to run real tests');
  // Example:
  // const client = new LiveClient({ accessKey: process.env.AK!, accessKeySecret: process.env.SK!, appId: Number(process.env.APP_ID) });
  // const start = await client.appStart(process.env.ANCHOR_CODE!);
  // await client.appHeartbeat(start.game_info.game_id);
  // await client.appEnd(start.game_info.game_id);
}
run();

