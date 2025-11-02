/*
 * MIT License
 *
 * Copyright (c) 2024 VTB-LINK and runstp.
 *
 * Based on bianka (Golang SDK) — https://github.com/VTB-LINK/bianka
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS," WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS
 * OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES, OR OTHER LIABILITY,
 * WHETHER IN AN ACTION OF CONTRACT, TORT, OR OTHERWISE, ARISING FROM, OUT OF,
 * OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
/**
 * Bianka JS SDK Example (Node ESM)
 *
 * 功能：与 Go 示例 main.go 等效的功能流程：
 * - 使用 accessKey/secret 和 appId 调用 /v2/app/start 获取场次与长连信息
 * - 启动长连：鉴权、心跳、消息分发
 * - 每 20s 调用项目心跳接口 /v2/app/heartbeat（保持业务心跳）
 * - 在退出时调用 /v2/app/end 结束项目
 *
 * 使用方法：
 * 1) 在 bianka-js 目录执行：npm install && npm run build
 * 2) 将下方 AK/SK/appId/code 替换为你自己的真实信息
 * 3) 运行：node examples/live-node.mjs
 */

import { LiveClient, basicWs, protoOp, protoPack, protoCmd } from '../dist/index.js';
import { inflateRawSync } from 'node:zlib';

// Node 环境没有 DecompressionStream，设置自定义 zlib inflater
protoPack.setInflater(async (raw) => new Uint8Array(inflateRawSync(raw)));

// 初始化配置（替换为真实值）
const rCfg = {
  accessKey: '申请的key',
  accessKeySecret: '申请的secret',
  appId: 0,
  // openPlatformHttpHost: 'https://live-open.biliapi.com', // 可选，默认即此值
};

// 主播身份码（替换为真实值）
const code = '主播的code';

// 工具函数：将 AppStartResponse 适配为 WsClient 所需的 StartResp 接口
function toStartRespAdapter(start) {
  return {
    GetAuthBody: () => new TextEncoder().encode(start.websocket_info.auth_body),
    GetLinks: () => start.websocket_info.wss_link,
  };
}

// 消息处理函数：打印原始消息，并进行自动解析
const messageHandle = async (wsClient, msg) => {
  try {
    const rawText = new TextDecoder().decode(msg.payload);
    console.log('[message raw]', rawText);

    const { cmd, data } = protoCmd.automaticParsingMessageCommand(msg.payload);
    switch (cmd) {
      case protoCmd.CmdLiveOpenPlatformDanmu:
        console.log('[danmu]', data);
        break;
      case protoCmd.CmdLiveOpenPlatformSendGift:
        console.log('[gift]', data);
        break;
      case protoCmd.CmdLiveOpenPlatformLiveStart:
      case protoCmd.CmdLiveOpenPlatformLiveEnd:
        console.log('[live status]', cmd, data);
        break;
      default:
        // 其它事件根据需要扩展
        console.log('[cmd]', cmd, data);
        break;
    }
  } catch (err) {
    console.error('[handle error]', err);
  }
};

// onClose 回调：与 Go 版本一致逻辑，必要场景下尝试重连
const onCloseHandle = async (wsClient, startResp, closeType) => {
  console.log('[ws onClose] type=', closeType);

  // 避免无限重连：与 Go 版本一致的判断
  if (
    closeType === basicWs.CloseActively ||
    closeType === basicWs.CloseReceivedShutdownMessage ||
    closeType === basicWs.CloseAuthFailed
  ) {
    console.log('[ws exit]');
    return;
  }

  // 可能情况下重连（注意：某些场景下 startResp 可能需要重新获取）
  try {
    await wsClient.dial(...startResp.GetLinks());
    await wsClient.sendAuth();
    wsClient.run();
    console.log('[ws reconnect success]');
  } catch (err) {
    console.error('[ws reconnect fail]', err);
  }
};

// 入口函数
async function main() {
  const liveClient = new LiveClient(rCfg);

  // 1. 项目开启
  let start;
  try {
    start = await liveClient.appStart(code);
  } catch (err) {
    console.error('[appStart fail]', err);
    process.exit(1);
  }

  console.log('[appStart ok]', {
    room_id: start.anchor_info.room_id,
    game_id: start.game_info.game_id,
    wss: start.websocket_info.wss_link,
  });

  // 2. 项目心跳（业务心跳）每 20 秒一次
  const heartbeatIntervalMs = 20000;
  const tk = setInterval(async () => {
    try {
      await liveClient.appHeartbeat(start.game_info.game_id);
      // console.log('[heartbeat ok]');
    } catch (err) {
      console.error('[heartbeat fail]', err);
    }
  }, heartbeatIntervalMs);

  // 3. 启动 WebSocket 长连：鉴权、心跳、消息分发
  const dispatcher = {
    [protoOp.OperationMessage]: messageHandle,
  };

  const startResp = toStartRespAdapter(start);
  const wsClient = new basicWs.WsClient(startResp, dispatcher, console).withOnClose(onCloseHandle);

  try {
    await wsClient.dial(...startResp.GetLinks());
    await wsClient.sendAuth();
    wsClient.run();
  } catch (err) {
    console.error('[ws start fail]', err);
    clearInterval(tk);
    try { await liveClient.appEnd(start.game_info.game_id); } catch {}
    process.exit(1);
  }

  // 4. 信号处理与退出清理
  const cleanExit = async () => {
    console.log('[exit] cleaning up...');
    clearInterval(tk);
    try {
      wsClient.close();
    } catch {}
    try {
      await liveClient.appEnd(start.game_info.game_id);
    } catch (err) {
      console.error('[appEnd fail]', err);
    }
    process.exit(0);
  };

  process.on('SIGINT', cleanExit);
  process.on('SIGTERM', cleanExit);
  process.on('SIGQUIT', cleanExit);
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});

