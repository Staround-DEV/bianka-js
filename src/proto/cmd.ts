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
export const CmdLiveOpenPlatformDanmu = "LIVE_OPEN_PLATFORM_DM";
export const CmdLiveOpenPlatformSendGift = "LIVE_OPEN_PLATFORM_SEND_GIFT";
export const CmdLiveOpenPlatformSuperChat = "LIVE_OPEN_PLATFORM_SUPER_CHAT";
export const CmdLiveOpenPlatformSuperChatDel = "LIVE_OPEN_PLATFORM_SUPER_CHAT_DEL";
export const CmdLiveOpenPlatformGuard = "LIVE_OPEN_PLATFORM_GUARD";
export const CmdLiveOpenPlatformLike = "LIVE_OPEN_PLATFORM_LIKE";
export const CmdLiveOpenPlatformRoomEnter = "LIVE_OPEN_PLATFORM_LIVE_ROOM_ENTER";
export const CmdLiveOpenPlatformLiveStart = "LIVE_OPEN_PLATFORM_LIVE_START";
export const CmdLiveOpenPlatformLiveEnd = "LIVE_OPEN_PLATFORM_LIVE_END";

export const CmdLiveRoomDanmu = "OPEN_LIVEROOM_DM";
export const CmdLiveRoomSendGift = "OPEN_LIVEROOM_SEND_GIFT";
export const CmdLiveRoomSuperChat = "OPEN_LIVEROOM_SUPER_CHAT";
export const CmdLiveRoomSuperChatDel = "OPEN_LIVEROOM_SUPER_CHAT_DEL";
export const CmdLiveRoomSuperGuard = "OPEN_LIVEROOM_GUARD";
export const CmdLiveRoomLike = "OPEN_LIVEROOM_LIKE";
export const CmdLiveRoomLiveRoomEnter = "OPEN_LIVEROOM_LIVE_ROOM_ENTER";
export const CmdLiveRoomLiveStart = "OPEN_LIVEROOM_LIVE_START";
export const CmdLiveRoomLiveEnd = "OPEN_LIVEROOM_LIVE_END";
export const CmdLiveRoomRoomChange = "OPEN_LIVEROOM_ROOM_CHANGE";
export const CmdLiveRoomRoomBlockMsg = "OPEN_LIVEROOM_ROOM_BLOCK_MSG";
export const CmdLiveRoomInteractWord = "OPEN_LIVEROOM_INTERACT_WORD";
export const CmdLiveRoomWarning = "OPEN_LIVEROOM_WARNING";

export interface Cmd<T = any> { cmd: string; data: T }

export function automaticParsingMessageCommand(payload: Uint8Array): { cmd: string; data: any } {
  const text = new TextDecoder().decode(payload);
  const obj = JSON.parse(text);
  return { cmd: obj.cmd, data: obj.data };
}
