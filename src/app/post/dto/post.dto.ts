export interface CreatePostDto {
    content: string;
    allowComment?: boolean;
}

export interface UpdatePostDto {
    content?: string;
    allowComment?: boolean;
}
