import { container } from "tsyringe";
import { TOKENS } from "./tokens";

import { UserService }             from "../../app/user/service/user.service";
import { UserController }          from "../../app/user/controller/user.controller";
import { UserRepository }          from "../../app/user/repository/user.repository";
import { FriendService }           from "../../app/user/service/friend.service";
import { FriendRepository }        from "../../app/user/repository/friend.repository";
import { FriendRequestService }    from "../../app/user/service/friendRequest.service";
import { FriendRequestRepository } from "../../app/user/repository/friendRequest.repository";
import { BlockService }            from "../../app/user/service/block.service";
import { BlockRepository }         from "../../app/user/repository/block.repository";

import { PostService }    from "../../app/post/service/post.service";
import { PostController } from "../../app/post/controller/post.controller";
import { PostRepository } from "../../app/post/repository/post.repository";

import { CommentService }    from "../../app/comment/service/comment.service";
import { CommentController } from "../../app/comment/controller/comment.controller";
import { CommentRepository } from "../../app/comment/repository/comment.repository";

import { NotificationService }    from "../../app/notification/service/notification.service";
import { NotificationController } from "../../app/notification/controller/notification.controller";
import { NotificationRepository } from "../../app/notification/repository/notification.repository";

import { cacheProvider }                     from "../cache/init";
import { s3CloudProvider }                   from "../cloud/init";
import { mailjetProvider, nodeMailerProvider } from "../notifcation/init";

import { AuthService }    from "../../app/auth/service/auth.service";
import { AuthController } from "../../app/auth/controller/auth.controller";
import { AuthRepository } from "../../app/auth/repository/auth.repository";
import { fireBaseProvider } from "../notifcation/init";
import { MessageRepository } from "../../app/user/repository/message.repository";
import { GroupRepository } from "../../app/user/repository/group.repository";
container.registerSingleton(TOKENS.UserService,             UserService);
container.registerSingleton(TOKENS.UserController,          UserController);
container.registerSingleton(TOKENS.UserRepository,          UserRepository);
container.registerSingleton(TOKENS.FriendService,           FriendService);
container.registerSingleton(TOKENS.FriendRepository,        FriendRepository);
container.registerSingleton(TOKENS.FriendRequestService,    FriendRequestService);
container.registerSingleton(TOKENS.FriendRequestRepository, FriendRequestRepository);
container.registerSingleton(TOKENS.BlockService,            BlockService);
container.registerSingleton(TOKENS.BlockRepository,         BlockRepository);

container.registerSingleton(TOKENS.PostService,    PostService);
container.registerSingleton(TOKENS.PostController, PostController);
container.registerSingleton(TOKENS.PostRepository, PostRepository);

container.registerSingleton(TOKENS.CommentService,    CommentService);
container.registerSingleton(TOKENS.CommentController, CommentController);
container.registerSingleton(TOKENS.CommentRepository, CommentRepository);

container.registerSingleton(TOKENS.NotificationService,    NotificationService);
container.registerSingleton(TOKENS.NotificationController, NotificationController);
container.registerSingleton(TOKENS.NotificationRepository, NotificationRepository);

container.registerInstance(TOKENS.CacheProvider,      cacheProvider);
container.registerInstance(TOKENS.CloudProvider,      s3CloudProvider);
container.registerInstance(TOKENS.MailjetProvider,    mailjetProvider);
container.registerInstance(TOKENS.NodeMailerProvider, nodeMailerProvider);
container.registerInstance(TOKENS.FireBaseProvider,   fireBaseProvider)

container.registerSingleton(TOKENS.AuthService,    AuthService);
container.registerSingleton(TOKENS.AuthController, AuthController);
container.registerSingleton(TOKENS.AuthRepository, AuthRepository);
container.registerSingleton(TOKENS.MessageRepository,MessageRepository);
container.registerSingleton(TOKENS.GroupRepository,GroupRepository);

export default container;
