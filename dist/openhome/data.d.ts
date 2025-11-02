import { BasicService } from "./basic.js";
export interface UserStatResp {
    following: number;
    follower: number;
    arc_passed_total: number;
}
export interface ArcStatResp {
    view: number;
    danmaku: number;
    reply: number;
    favorite: number;
    coin: number;
    share: number;
    like: number;
}
export interface ArcIncStatsResp {
    inc_click: number;
    inc_dm: number;
    icn_reply: number;
    inc_fav: number;
    inc_coin: number;
    inc_share: number;
    inc_like: number;
    inc_elec: number;
}
export interface ArtStartData {
    id: number;
    title: string;
    summary: string;
    banner_url: string;
    template_id: number;
    state: number;
    image_urls: string[];
    publish_time: number;
    ctime: number;
    stats: {
        view: number;
        favorite: number;
        like: number;
        dislike: number;
        reply: number;
        share: number;
        coin: number;
    };
    reason: string;
    words: number;
    top_video_bvid: string;
}
export type ArtStatResp = Record<string, ArtStartData>;
export interface ArtIncStatsResp {
    inc_reply: number;
    inc_read: number;
    inc_fav: number;
    inc_likes: number;
    inc_share: number;
    inc_coin: number;
}
export declare class DataAPI {
    private bs;
    constructor(bs: BasicService);
    private get app();
    userStat(accessToken: string): Promise<UserStatResp>;
    arcStat(accessToken: string, resourceID: string): Promise<ArcStatResp>;
    arcIncStats(accessToken: string): Promise<ArcIncStatsResp>;
    artStat(accessToken: string, ids: string[]): Promise<ArtStatResp>;
    artIncStats(accessToken: string): Promise<ArtIncStatsResp>;
}
