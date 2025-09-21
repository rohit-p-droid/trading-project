/**
 * WebSocket service for real-time market data updates
 * Purpose: Handle Socket.IO connections and real-time data broadcasting
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { Server } from 'socket.io';
import redisClient from '../../db/redis.js';
import logger from '../../utils/logger.js';
import { config } from '../../config/index.js';

class WebSocketService {
  constructor() {
    this.io = null;
    this.connectedClients = new Map();
    this.channels = {
      TOP_MOVERS: 'market:top-movers',
      INDICES: 'market:indices',
      STOCK_UPDATES: 'market:stocks',
    };
  }

  /**
   * Initialize Socket.IO server
   * @param {Object} httpServer - HTTP server instance
   */
  initialize(httpServer) {
    try {
      this.io = new Server(httpServer, {
        cors: {
          origin: config.CORS_ORIGIN?.split(',').map(origin => origin.trim()) || "*",
          credentials: true,
        },
        pingTimeout: 60000,
        pingInterval: 25000,
      });

      this.setupEventHandlers();
      this.subscribeToRedisChannels();

      logger.info('WebSocket service initialized successfully');
    } catch (error) {
      logger.error({ error }, 'Failed to initialize WebSocket service');
      throw error;
    }
  }

  /**
   * Setup Socket.IO event handlers
   */
  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      const clientId = socket.id;
      const clientIP = socket.handshake.address;
      
      logger.info({ clientId, clientIP }, 'Client connected to WebSocket');

      // Store client info
      this.connectedClients.set(clientId, {
        socket,
        connectedAt: new Date(),
        subscribedChannels: new Set(),
        clientIP,
      });

      // Handle channel subscriptions
      socket.on('subscribe', (data) => {
        this.handleSubscription(socket, data);
      });

      socket.on('unsubscribe', (data) => {
        this.handleUnsubscription(socket, data);
      });

      // Handle disconnection
      socket.on('disconnect', (reason) => {
        logger.info({ clientId, reason }, 'Client disconnected from WebSocket');
        this.connectedClients.delete(clientId);
      });

      // Handle errors
      socket.on('error', (error) => {
        logger.error({ clientId, error }, 'WebSocket client error');
      });

      // Send initial connection acknowledgment
      socket.emit('connected', {
        clientId,
        timestamp: new Date().toISOString(),
        availableChannels: Object.keys(this.channels),
      });
    });

    this.io.engine.on('connection_error', (err) => {
      logger.error({ error: err }, 'WebSocket connection error');
    });
  }

  /**
   * Handle client channel subscription
   * @param {Object} socket - Socket.IO socket instance
   * @param {Object} data - Subscription data
   */
  handleSubscription(socket, data) {
    const clientId = socket.id;
    const { channel } = data;

    if (!channel) {
      socket.emit('error', { message: 'Channel name is required' });
      return;
    }

    const validChannels = ['top-movers', 'indices', 'stocks'];
    if (!validChannels.includes(channel)) {
      socket.emit('error', { 
        message: `Invalid channel: ${channel}. Valid channels: ${validChannels.join(', ')}` 
      });
      return;
    }

    try {
      // Join Socket.IO room
      socket.join(channel);

      // Update client subscription info
      const client = this.connectedClients.get(clientId);
      if (client) {
        client.subscribedChannels.add(channel);
      }

      logger.info({ clientId, channel }, 'Client subscribed to channel');

      socket.emit('subscribed', {
        channel,
        timestamp: new Date().toISOString(),
      });

      // Send initial data if available
      this.sendInitialData(socket, channel);
    } catch (error) {
      logger.error({ clientId, channel, error }, 'Failed to subscribe client to channel');
      socket.emit('error', { message: 'Failed to subscribe to channel' });
    }
  }

  /**
   * Handle client channel unsubscription
   * @param {Object} socket - Socket.IO socket instance
   * @param {Object} data - Unsubscription data
   */
  handleUnsubscription(socket, data) {
    const clientId = socket.id;
    const { channel } = data;

    if (!channel) {
      socket.emit('error', { message: 'Channel name is required' });
      return;
    }

    try {
      // Leave Socket.IO room
      socket.leave(channel);

      // Update client subscription info
      const client = this.connectedClients.get(clientId);
      if (client) {
        client.subscribedChannels.delete(channel);
      }

      logger.info({ clientId, channel }, 'Client unsubscribed from channel');

      socket.emit('unsubscribed', {
        channel,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error({ clientId, channel, error }, 'Failed to unsubscribe client from channel');
      socket.emit('error', { message: 'Failed to unsubscribe from channel' });
    }
  }

  /**
   * Send initial data to newly subscribed client
   * @param {Object} socket - Socket.IO socket instance
   * @param {string} channel - Channel name
   */
  async sendInitialData(socket, channel) {
    try {
      let data = null;

      switch (channel) {
        case 'top-movers':
          data = await redisClient.get('market:top-gainers:5') || 
                 await redisClient.get('market:top-losers:5');
          break;
        case 'indices':
          data = await redisClient.get('market:indices');
          break;
        default:
          break;
      }

      if (data) {
        socket.emit('initial-data', {
          channel,
          data,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      logger.error({ channel, error }, 'Failed to send initial data');
    }
  }

  /**
   * Subscribe to Redis channels for real-time updates
   */
  async subscribeToRedisChannels() {
    try {
      // Subscribe to top movers updates
      await redisClient.subscribe(this.channels.TOP_MOVERS, (data) => {
        this.broadcastToChannel('top-movers', {
          type: 'top-movers-update',
          data: data.data,
          timestamp: data.timestamp,
        });
      });

      // Subscribe to indices updates
      await redisClient.subscribe(this.channels.INDICES, (data) => {
        this.broadcastToChannel('indices', {
          type: 'indices-update',
          data: data.data,
          timestamp: data.timestamp,
        });
      });

      logger.info('Subscribed to Redis channels for real-time updates');
    } catch (error) {
      logger.error({ error }, 'Failed to subscribe to Redis channels');
    }
  }

  /**
   * Broadcast message to all clients in a channel
   * @param {string} channel - Channel name
   * @param {Object} message - Message to broadcast
   */
  broadcastToChannel(channel, message) {
    try {
      this.io.to(channel).emit('update', message);
      
      logger.debug({ 
        channel, 
        type: message.type,
        clientCount: this.io.sockets.adapter.rooms.get(channel)?.size || 0 
      }, 'Broadcasted message to channel');
    } catch (error) {
      logger.error({ channel, error }, 'Failed to broadcast message to channel');
    }
  }

  /**
   * Broadcast message to specific client
   * @param {string} clientId - Client socket ID
   * @param {Object} message - Message to send
   */
  sendToClient(clientId, message) {
    try {
      const client = this.connectedClients.get(clientId);
      if (client) {
        client.socket.emit('message', message);
        logger.debug({ clientId }, 'Sent message to specific client');
      }
    } catch (error) {
      logger.error({ clientId, error }, 'Failed to send message to client');
    }
  }

  /**
   * Get connected clients statistics
   */
  getStats() {
    const stats = {
      totalConnections: this.connectedClients.size,
      channels: {},
    };

    // Count clients per channel
    for (const [clientId, client] of this.connectedClients) {
      for (const channel of client.subscribedChannels) {
        stats.channels[channel] = (stats.channels[channel] || 0) + 1;
      }
    }

    return stats;
  }

  /**
   * Publish data to a specific WebSocket channel
   * @param {string} channel - Channel name
   * @param {Object} data - Data to publish
   */
  publishToChannel(channel, data) {
    if (!this.io) {
      logger.warn('WebSocket service not initialized');
      return;
    }

    try {
      // Map channel names to Socket.IO room names
      const channelMapping = {
        'indices:live': 'indices',
        'market:top-movers': 'top-movers',
        'market:stocks': 'stocks'
      };

      const roomName = channelMapping[channel] || channel;
      
      // Emit to all clients in the room
      this.io.to(roomName).emit('market_data', {
        channel: roomName,
        ...data,
        timestamp: new Date().toISOString()
      });

      logger.info({ channel, roomName, dataType: data.type }, 'Published data to WebSocket channel');
    } catch (error) {
      logger.error({ channel, error }, 'Failed to publish data to WebSocket channel');
    }
  }

  /**
   * Close WebSocket service
   */
  async close() {
    try {
      if (this.io) {
        this.io.close();
      }
      this.connectedClients.clear();
      logger.info('WebSocket service closed');
    } catch (error) {
      logger.error({ error }, 'Error closing WebSocket service');
    }
  }
}

// Create a singleton instance
const webSocketService = new WebSocketService();

/**
 * Publish data to WebSocket channel (standalone function for background jobs)
 * @param {string} channel - Channel name
 * @param {Object} data - Data to publish
 */
export const publishToWebSocket = (channel, data) => {
  webSocketService.publishToChannel(channel, data);
};

export default WebSocketService;
