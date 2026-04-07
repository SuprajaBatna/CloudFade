import { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class DeletionGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private logger;
    handleMessage(client: Socket, payload: string): void;
    afterInit(server: Server): void;
    handleDisconnect(client: Socket): void;
    handleConnection(client: Socket, ...args: any[]): void;
    emitDeletionProgress(data: {
        policyId: string;
        resourceId: string;
        progress: number;
        status: string;
        aiInsight?: string;
    }): void;
}
//# sourceMappingURL=deletion.gateway.d.ts.map