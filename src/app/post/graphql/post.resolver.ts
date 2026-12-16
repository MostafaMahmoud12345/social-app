import { TOKENS } from "../../../lib/di/tokens"
import { PostService } from "../service/post.service"
import container from '../../../lib/di/container'
import { CreatePostDto } from "../dto/post.dto"
import { graphQlAuthGuard } from "../../../lib/auth/authGuard"

export const postService=container.resolve<PostService>(TOKENS.PostService)

export const createPostResolver=async function(_parent:any,args:CreatePostDto,context:any) {
  try{
    const payloud=graphQlAuthGuard(context);
   const post= await postService.createPost(args,payloud.id as string)
   return {message:'post created seccessfully',success:true,data:post}
  }catch(error){
   throw error
  }
}