import { BasicService } from "./basic.js";
export interface ArchiveEditReq {
    resource_id: string;
    title: string;
    cover: string;
    tid: number;
    desc: string;
    no_reprint: number;
}
export interface ArchiveEditResp {
    resource_id: string;
}
export interface ArchiveViewResp {
    resource_id: string;
    title: string;
    cover: string;
    tid: number;
    no_reprint: number;
    desc: string;
    tag: string;
    copyright: number;
    ctime: number;
    ptime: number;
    video_info: {
        cid: any;
        filename: string;
        duration: number;
        share_url: string;
        iframe_url: string;
    };
    addit_info: {
        state: number;
        state_desc: string;
        reject_reason: string;
    };
}
export interface ArchiveViewListResp {
    page: {
        pn: number;
        ps: number;
        total: number;
    };
    list: ArchiveViewResp[];
}
export declare const ArchiveStatus: {
    readonly all: "all";
    readonly is_pubing: "is_pubing";
    readonly pubed: "pubed";
    readonly not_pubed: "not_pubed";
};
export interface ArchiveViewListReq {
    pn: number;
    ps: number;
    status: string;
}
export interface ArchiveType {
    id: number;
    parent: number;
    name: string;
    description: string;
}
export interface ArchiveTypeListResp extends ArchiveType {
    children: ArchiveType[];
}
export interface UploadInitResp {
    upload_token: string;
}
export declare const UploadUTypeSmallFile = 0;
export declare const UploadUTypePart = 1;
export interface UploadInitReq {
    name: string;
    utype: number;
}
export interface ArchiveSubmitResp {
    resource_id: string;
}
export interface ArchiveSubmitReq {
    title: string;
    cover: string;
    tid: number;
    tag: string;
    desc: string;
    copyright: number;
    source: string;
    no_reprint: number;
    topic_id: number;
}
export interface ArchiveUploadCoverResp {
    url: string;
}
export declare class ArchiveAPI {
    private bs;
    constructor(bs: BasicService);
    private get app();
    edit(accessToken: string, req: ArchiveEditReq): Promise<ArchiveEditResp>;
    delete(accessToken: string, resourceID: string): Promise<void>;
    view(accessToken: string, resourceID: string): Promise<ArchiveViewResp>;
    viewList(accessToken: string, req: ArchiveViewListReq): Promise<ArchiveViewListResp>;
    typeList(accessToken: string): Promise<ArchiveTypeListResp>;
    uploadInit(accessToken: string, req: UploadInitReq): Promise<UploadInitResp>;
    uploadComplete(uploadToken: string): Promise<void>;
    submit(accessToken: string, uploadToken: string, req: ArchiveSubmitReq): Promise<ArchiveSubmitResp>;
    uploadCover(accessToken: string, file: Blob): Promise<ArchiveUploadCoverResp>;
}
