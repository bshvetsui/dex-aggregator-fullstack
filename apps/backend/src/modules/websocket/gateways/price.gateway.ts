import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { DexAggregatorService } from '../../dex/services/dex-aggregator.service';

interface PriceSubscription {
  fromToken: string;
  toToken: string;
  fromAmount: string;
  chainId: number;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class PriceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(PriceGateway.name);
  private subscriptions = new Map<string, PriceSubscription[]>();

  constructor(private readonly dexAggregator: DexAggregatorService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.subscriptions.set(client.id, []);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.subscriptions.delete(client.id);
  }

  @SubscribeMessage('subscribe_price')
  handlePriceSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: PriceSubscription,
  ) {
    this.logger.debug(
      `Client ${client.id} subscribed to ${data.fromToken}/${data.toToken}`,
    );

    const clientSubs = this.subscriptions.get(client.id) || [];
    clientSubs.push(data);
    this.subscriptions.set(client.id, clientSubs);

    // Send immediate quote
    this.sendQuoteToClient(client.id, data);

    return { status: 'subscribed', pair: `${data.fromToken}/${data.toToken}` };
  }

  @SubscribeMessage('unsubscribe_price')
  handlePriceUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { fromToken: string; toToken: string },
  ) {
    const clientSubs = this.subscriptions.get(client.id) || [];
    const filtered = clientSubs.filter(
      (sub) =>
        !(sub.fromToken === data.fromToken && sub.toToken === data.toToken),
    );
    this.subscriptions.set(client.id, filtered);

    return { status: 'unsubscribed' };
  }

  /**
   * Update prices every 5 seconds for all active subscriptions
   */
  @Interval(5000)
  async updatePrices() {
    for (const [clientId, subs] of this.subscriptions.entries()) {
      for (const sub of subs) {
        await this.sendQuoteToClient(clientId, sub);
      }
    }
  }

  private async sendQuoteToClient(
    clientId: string,
    subscription: PriceSubscription,
  ) {
    try {
      const quote = await this.dexAggregator.getBestQuote({
        fromToken: subscription.fromToken,
        toToken: subscription.toToken,
        fromAmount: subscription.fromAmount,
        chainId: subscription.chainId,
      });

      this.server.to(clientId).emit('price_update', {
        fromToken: subscription.fromToken,
        toToken: subscription.toToken,
        quote,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(
        `Failed to get quote for client ${clientId}: ${error.message}`,
      );
    }
  }
}
