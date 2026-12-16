import { TOKENS } from '../../../lib/di/tokens';
import  container  from '../../../lib/di/container';

import { onModel } from '../interface/message.interface';
import { UserService } from '../service/user.service';
import { Server, Socket } from 'socket.io';


interface PrivateMessage {
  text: string;
  to: string;
}

interface GroupMessage {
  text: string;
  groupId: string;
}

const userService: UserService = container.resolve<UserService>(TOKENS.UserService);
export async function registerChat(socket:Socket, io: Server): Promise<void> {
  let me={ id: socket.data.user.id, userName:socket.data.user.userName};
  const groups = await userService.getMyGroups(me.id);
  groups.forEach((group) => socket.join(`group:${group._id}`));

  socket.on('private:send', async (data: PrivateMessage): Promise<void> => {
  try {
    const msg = await userService.saveMessage(me.id, {
      text: data.text,
      to: data.to,
      onModel: onModel.User,
    });
    io.to([`user:${data.to}`, `user:${me.id}`]).emit('private:message', msg);
  } catch (err) {
    console.error('private:send error:', err);
  }
});

  socket.on('group:send', async (data: GroupMessage): Promise<void> => {
    
    const msg = await userService.saveMessage(me.id, {
      text: data.text,
      to: data.groupId,
      onModel:onModel.Group
    });
    io.to(`group:${data.groupId}`).emit('group:message', msg);
  });

  socket.on('typing', (data: { to?: string; groupId?: string }): void => {
    if (data.to) {
      io.to(`user:${data.to}`).emit('typing', { from: { _id: me.id, userName: me.userName } });
    }
    if (data.groupId) {
      io.to(`group:${data.groupId}`).emit('typing', { from: { _id: me.id,userName: me.userName || socket.data.user?.name },
         groupId: data.groupId });
    }
  });
}