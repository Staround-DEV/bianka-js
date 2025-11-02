export declare const CmdLiveOpenPlatformDanmu = "LIVE_OPEN_PLATFORM_DM";
export declare const CmdLiveOpenPlatformSendGift = "LIVE_OPEN_PLATFORM_SEND_GIFT";
export declare const CmdLiveOpenPlatformSuperChat = "LIVE_OPEN_PLATFORM_SUPER_CHAT";
export declare const CmdLiveOpenPlatformSuperChatDel = "LIVE_OPEN_PLATFORM_SUPER_CHAT_DEL";
export declare const CmdLiveOpenPlatformGuard = "LIVE_OPEN_PLATFORM_GUARD";
export declare const CmdLiveOpenPlatformLike = "LIVE_OPEN_PLATFORM_LIKE";
export declare const CmdLiveOpenPlatformRoomEnter = "LIVE_OPEN_PLATFORM_LIVE_ROOM_ENTER";
export declare const CmdLiveOpenPlatformLiveStart = "LIVE_OPEN_PLATFORM_LIVE_START";
export declare const CmdLiveOpenPlatformLiveEnd = "LIVE_OPEN_PLATFORM_LIVE_END";
export declare const CmdLiveRoomDanmu = "OPEN_LIVEROOM_DM";
export declare const CmdLiveRoomSendGift = "OPEN_LIVEROOM_SEND_GIFT";
export declare const CmdLiveRoomSuperChat = "OPEN_LIVEROOM_SUPER_CHAT";
export declare const CmdLiveRoomSuperChatDel = "OPEN_LIVEROOM_SUPER_CHAT_DEL";
export declare const CmdLiveRoomSuperGuard = "OPEN_LIVEROOM_GUARD";
export declare const CmdLiveRoomLike = "OPEN_LIVEROOM_LIKE";
export declare const CmdLiveRoomLiveRoomEnter = "OPEN_LIVEROOM_LIVE_ROOM_ENTER";
export declare const CmdLiveRoomLiveStart = "OPEN_LIVEROOM_LIVE_START";
export declare const CmdLiveRoomLiveEnd = "OPEN_LIVEROOM_LIVE_END";
export declare const CmdLiveRoomRoomChange = "OPEN_LIVEROOM_ROOM_CHANGE";
export declare const CmdLiveRoomRoomBlockMsg = "OPEN_LIVEROOM_ROOM_BLOCK_MSG";
export declare const CmdLiveRoomInteractWord = "OPEN_LIVEROOM_INTERACT_WORD";
export declare const CmdLiveRoomWarning = "OPEN_LIVEROOM_WARNING";
export interface Cmd<T = any> {
    cmd: string;
    data: T;
}
export declare function automaticParsingMessageCommand(payload: Uint8Array): {
    cmd: string;
    data: any;
};
